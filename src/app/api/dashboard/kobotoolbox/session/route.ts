import { NextRequest, NextResponse } from 'next/server';

const KOBOTOOLBOX_API_URL = 'https://kc.kobotoolbox.org/api/v1/data/3359402?format=json';

interface KobotoolboxData {
  _id: string;
  _submission_time: string;
  numero_session: string;
  attentes_session: string;
  thematique_session_pertinence: string;
  qualite_presentations_session: string;
  intervenants_session_satisfaction: string;
  connaissances_session_acquise_utilite: string;
  qualite_moderation_session: string;
  echanges_session: string;
  logistique_session: string;
  thematique_session_defi_pays: string;
  recommandation_session: string;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId');

    if (!sessionId || isNaN(parseInt(sessionId))) {
      return NextResponse.json({ error: 'Invalid or missing sessionId' }, { status: 400 });
    }

    const sessionNum = parseInt(sessionId, 10);

    const response = await fetch(KOBOTOOLBOX_API_URL, {
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch data from Kobotoolbox');
    }

    const data: KobotoolboxData[] = await response.json();

    if (!data || !Array.isArray(data)) {
      throw new Error('Invalid data format from API');
    }

    // Filter and convert string values to numbers for the specific session
    const sessionData = data
      .filter((item) => item.numero_session && item.numero_session.trim() !== '')
      .map((item) => ({
        ...item,
        numero_session: parseInt(item.numero_session, 10) || 0,
        attentes_session: parseFloat(item.attentes_session) || 0,
        thematique_session_pertinence: parseFloat(item.thematique_session_pertinence) || 0,
        qualite_presentations_session: parseFloat(item.qualite_presentations_session) || 0,
        intervenants_session_satisfaction: parseFloat(item.intervenants_session_satisfaction) || 0,
        connaissances_session_acquise_utilite: parseFloat(item.connaissances_session_acquise_utilite) || 0,
        qualite_moderation_session: parseFloat(item.qualite_moderation_session) || 0,
        echanges_session: parseFloat(item.echanges_session) || 0,
        logistique_session: parseFloat(item.logistique_session) || 0,
        thematique_session_defi_pays: parseFloat(item.thematique_session_defi_pays) || 0,
        recommandation_session: parseFloat(item.recommandation_session) || 0,
      }))
      .filter((item) => item.numero_session === sessionNum);

    if (sessionData.length === 0) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const responsesCount = sessionData.length;

    // Calculate session mean score
    const allSessionScores = sessionData.flatMap((item) => [
      item.attentes_session,
      item.thematique_session_pertinence,
      item.qualite_presentations_session,
      item.intervenants_session_satisfaction,
      item.connaissances_session_acquise_utilite,
      item.qualite_moderation_session,
      item.echanges_session,
      item.logistique_session,
      item.thematique_session_defi_pays,
      item.recommandation_session,
    ]);

    const sessionMeanScore = allSessionScores.reduce((sum, score) => sum + score, 0) / allSessionScores.length;

    // Calculate criterion scores for the session
    const criterionScores = [
      {
        criterion: 'attentes_session',
        name: 'Attentes',
        score: sessionData.reduce((sum, item) => sum + item.attentes_session, 0) / responsesCount,
      },
      {
        criterion: 'thematique_session_pertinence',
        name: 'Pertinence thématique',
        score:
          sessionData.reduce((sum, item) => sum + item.thematique_session_pertinence, 0) /
          responsesCount,
      },
      {
        criterion: 'qualite_presentations_session',
        name: 'Qualité des présentations',
        score:
          sessionData.reduce((sum, item) => sum + item.qualite_presentations_session, 0) / responsesCount,
      },
      {
        criterion: 'intervenants_session_satisfaction',
        name: 'Satisfaction intervenants',
        score:
          sessionData.reduce((sum, item) => sum + item.intervenants_session_satisfaction, 0) /
          responsesCount,
      },
      {
        criterion: 'connaissances_session_acquise_utilite',
        name: 'Utilité connaissances acquises',
        score:
          sessionData.reduce((sum, item) => sum + item.connaissances_session_acquise_utilite, 0) /
          responsesCount,
      },
      {
        criterion: 'qualite_moderation_session',
        name: 'Qualité modulation',
        score:
          sessionData.reduce((sum, item) => sum + item.qualite_moderation_session, 0) / responsesCount,
      },
      {
        criterion: 'echanges_session',
        name: 'Échanges',
        score: sessionData.reduce((sum, item) => sum + item.echanges_session, 0) / responsesCount,
      },
      {
        criterion: 'logistique_session',
        name: 'Logistique',
        score: sessionData.reduce((sum, item) => sum + item.logistique_session, 0) / responsesCount,
      },
      {
        criterion: 'thematique_session_defi_pays',
        name: 'Défi thématique pour votre pays',
        score:
          sessionData.reduce((sum, item) => sum + item.thematique_session_defi_pays, 0) /
          responsesCount,
      },
      {
        criterion: 'recommandation_session',
        name: 'Recommandation',
        score:
          sessionData.reduce((sum, item) => sum + item.recommandation_session, 0) / responsesCount,
      },
    ].map((criterion) => ({
      ...criterion,
      score: parseFloat(criterion.score.toFixed(2)),
    }));

    // Calculate recommendation stats
    const strongRecommendations = sessionData.filter(
      (item) => item.recommandation_session >= 4,
    ).length;
    const weakRecommendations = sessionData.filter(
      (item) => item.recommandation_session < 3,
    ).length;

    // Calculate recommendation distribution
    const recommendationDistribution = Array.from({ length: 5 }, (_, i) => ({
      value: i + 1,
      count: sessionData.filter((item) => item.recommandation_session === i + 1).length,
    })).reduce((acc, item) => ({ ...acc, [item.value]: item.count }), {} as Record<number, number>);

    return NextResponse.json(
      {
        session: sessionNum,
        responsesCount,
        sessionMeanScore: parseFloat(sessionMeanScore.toFixed(2)),
        criterionScores,
        recommendationStats: {
          mean: parseFloat(
            (sessionData.reduce((sum, item) => sum + item.recommandation_session, 0) / responsesCount).toFixed(2),
          ),
          strongRecommendations,
          weakRecommendations,
        },
        recommendationDistribution,
        evaluations: sessionData.map((item) => ({
          id: item._id,
          date: item._submission_time,
          scores: {
            attentes: item.attentes_session,
            pertinence: item.thematique_session_pertinence,
            presentations: item.qualite_presentations_session,
            intervenants: item.intervenants_session_satisfaction,
            connaissances: item.connaissances_session_acquise_utilite,
            moderation: item.qualite_moderation_session,
            echanges: item.echanges_session,
            logistique: item.logistique_session,
            defi_pays: item.thematique_session_defi_pays,
            recommandation: item.recommandation_session,
          },
        })),
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Content-Type': 'application/json',
        },
      },
    );
  } catch (error) {
    console.error('Error fetching session data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session data', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
