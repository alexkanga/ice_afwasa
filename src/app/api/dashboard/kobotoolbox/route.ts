import { NextResponse } from 'next/server';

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

export async function GET() {
  try {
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

    // Convert string values to numbers and filter out invalid entries
    const validData = data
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
      .filter((item) => item.numero_session > 0);

    if (validData.length === 0) {
      throw new Error('No valid data found');
    }

    // Calculate global KPIs
    const allScores = validData.flatMap((item) => [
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

    const globalMeanScore = allScores.reduce((sum, score) => sum + score, 0) / allScores.length;
    const totalResponses = validData.length;
    const recommendationScore =
      validData.reduce((sum, item) => sum + item.recommandation_session, 0) / totalResponses;
    const recommendationPercentage =
      validData.filter((item) => item.recommandation_session >= 4).length / totalResponses * 100;
    const intervenantsSatisfaction =
      validData.reduce((sum, item) => sum + item.intervenants_session_satisfaction, 0) / totalResponses;

    // Calculate standard deviation
    const variance = allScores.reduce((sum, score) => sum + Math.pow(score - globalMeanScore, 2), 0) / allScores.length;
    const globalStd = Math.sqrt(variance);

    // Calculate session stats
    const sessionStats = Array.from(new Set(validData.map((item) => item.numero_session)))
      .sort((a, b) => a - b)
      .map((session) => {
        const sessionData = validData.filter((item) => item.numero_session === session);
        const sessionScores = sessionData.flatMap((item) => [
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
        const meanScore = sessionScores.reduce((sum, score) => sum + score, 0) / sessionScores.length;

        return {
          session,
          meanScore,
          responses: sessionData.length,
          criterionScores: {
            attentes_session:
              sessionData.reduce((sum, item) => sum + item.attentes_session, 0) / sessionData.length,
            thematique_session_pertinence:
              sessionData.reduce((sum, item) => sum + item.thematique_session_pertinence, 0) /
              sessionData.length,
            qualite_presentations_session:
              sessionData.reduce((sum, item) => sum + item.qualite_presentations_session, 0) /
              sessionData.length,
            intervenants_session_satisfaction:
              sessionData.reduce((sum, item) => sum + item.intervenants_session_satisfaction, 0) /
              sessionData.length,
            connaissances_session_acquise_utilite:
              sessionData.reduce((sum, item) => sum + item.connaissances_session_acquise_utilite, 0) /
              sessionData.length,
            qualite_moderation_session:
              sessionData.reduce((sum, item) => sum + item.qualite_moderation_session, 0) /
              sessionData.length,
            echanges_session:
              sessionData.reduce((sum, item) => sum + item.echanges_session, 0) / sessionData.length,
            logistique_session:
              sessionData.reduce((sum, item) => sum + item.logistique_session, 0) / sessionData.length,
            thematique_session_defi_pays:
              sessionData.reduce((sum, item) => sum + item.thematique_session_defi_pays, 0) /
              sessionData.length,
            recommandation_session:
              sessionData.reduce((sum, item) => sum + item.recommandation_session, 0) /
              sessionData.length,
          },
        };
      });

    const excellentSessions = sessionStats.filter((s) => s.meanScore >= 4.0);
    const bestSession = sessionStats.reduce((best, current) =>
      current.meanScore > best.meanScore ? current : best,
    );
    const worstSession = sessionStats.reduce((worst, current) =>
      current.meanScore < worst.meanScore ? current : worst,
    );

    // Calculate criteria detail
    const criteriaDetail = [
      { criterion: 'attentes_session', score: globalMeanScore, name: 'Attentes' },
      {
        criterion: 'thematique_session_pertinence',
        score:
          validData.reduce((sum, item) => sum + item.thematique_session_pertinence, 0) / totalResponses,
        name: 'Pertinence thématique',
      },
      {
        criterion: 'qualite_presentations_session',
        score:
          validData.reduce((sum, item) => sum + item.qualite_presentations_session, 0) / totalResponses,
        name: 'Qualité des présentations',
      },
      {
        criterion: 'intervenants_session_satisfaction',
        score:
          validData.reduce((sum, item) => sum + item.intervenants_session_satisfaction, 0) /
          totalResponses,
        name: 'Satisfaction intervenants',
      },
      {
        criterion: 'connaissances_session_acquise_utilite',
        score:
          validData.reduce((sum, item) => sum + item.connaissances_session_acquise_utilite, 0) /
          totalResponses,
        name: 'Utilité connaissances acquises',
      },
      {
        criterion: 'qualite_moderation_session',
        score:
          validData.reduce((sum, item) => sum + item.qualite_moderation_session, 0) / totalResponses,
        name: 'Qualité modulation',
      },
      {
        criterion: 'echanges_session',
        score:
          validData.reduce((sum, item) => sum + item.echanges_session, 0) / totalResponses,
        name: 'Échanges',
      },
      {
        criterion: 'logistique_session',
        score:
          validData.reduce((sum, item) => sum + item.logistique_session, 0) / totalResponses,
        name: 'Logistique',
      },
      {
        criterion: 'thematique_session_defi_pays',
        score:
          validData.reduce((sum, item) => sum + item.thematique_session_defi_pays, 0) / totalResponses,
        name: 'Défi thématique pour votre pays',
      },
      {
        criterion: 'recommandation_session',
        score:
          validData.reduce((sum, item) => sum + item.recommandation_session, 0) / totalResponses,
        name: 'Recommandation',
      },
    ].map((criterion) => ({
      ...criterion,
      status: criterion.score >= 3.5 ? 'Bon' : criterion.score >= 2.5 ? 'Moyen' : 'À améliorer',
    }));

    // Response distribution
    const responseDistribution = Array.from({ length: 5 }, (_, i) => ({
      score: i + 1,
      count: validData.filter((item) => item.recommandation_session === i + 1).length,
    }));

    return NextResponse.json(
      {
        globalKPIs: {
          globalMeanScore: parseFloat(globalMeanScore.toFixed(2)),
          totalResponses,
          recommendationScore: parseFloat(recommendationScore.toFixed(2)),
          recommendationPercentage: parseFloat(recommendationPercentage.toFixed(2)),
          intervenantsSatisfaction: parseFloat(intervenantsSatisfaction.toFixed(2)),
          globalStd: parseFloat(globalStd.toFixed(2)),
          excellentSessionsCount: excellentSessions.length,
        },
        criteriaDetail,
        sessionStats,
        bestSession: {
          session: bestSession.session,
          meanScore: parseFloat(bestSession.meanScore.toFixed(2)),
          responses: bestSession.responses,
        },
        worstSession: {
          session: worstSession.session,
          meanScore: parseFloat(worstSession.meanScore.toFixed(2)),
          responses: worstSession.responses,
        },
        excellentSessions: excellentSessions.map((s) => ({
          session: s.session,
          meanScore: parseFloat(s.meanScore.toFixed(2)),
        })),
        responseDistribution,
        evaluationsCount: totalResponses,
        uniqueSessionsCount: sessionStats.length,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Content-Type': 'application/json',
        },
      },
    );
  } catch (error) {
    console.error('Error fetching Kobotoolbox data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
