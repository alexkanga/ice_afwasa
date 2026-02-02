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
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '10', 10);
    const sessionId = searchParams.get('sessionId');

    if (page < 1 || pageSize < 1 || pageSize > 100) {
      return NextResponse.json({ error: 'Invalid pagination parameters' }, { status: 400 });
    }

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

    // Convert string values to numbers and filter
    let validData = data
      .filter((item) => item.numero_session && item.numero_session.trim() !== '')
      .map((item, index) => ({
        ...item,
        index: index + 1,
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

    // Filter by session if provided
    if (sessionId) {
      const sessionNum = parseInt(sessionId, 10);
      if (!isNaN(sessionNum)) {
        validData = validData.filter((item) => item.numero_session === sessionNum);
      }
    }

    // Sort by submission time (newest first)
    validData.sort((a, b) =>
      new Date(b._submission_time).getTime() - new Date(a._submission_time).getTime(),
    );

    // Calculate pagination
    const total = validData.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const paginatedData = validData.slice(startIndex, startIndex + pageSize);

    const formattedData = paginatedData.map((item) => ({
      id: item._id,
      index: item.index,
      numero_session: item.numero_session,
      date_soumission: item._submission_time,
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
    }));

    return NextResponse.json(
      {
        data: formattedData,
        pagination: {
          page,
          pageSize,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Content-Type': 'application/json',
        },
      },
    );
  } catch (error) {
    console.error('Error fetching evaluations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch evaluations', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
