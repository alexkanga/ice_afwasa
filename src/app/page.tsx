'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Activity, TrendingUp, Users, Star, BarChart3, CheckCircle } from 'lucide-react';

// Design System Colors
const COLOR_BLEU_NUIT = '#2D338F';
const COLOR_VERT_MENTHE = '#039A5A';
const COLOR_BLEU_CERULEEN = '#00AEEF';
const COLOR_NOIR = '#000000';
const COLOR_SESSION_A_AMELIORER = '#F08080';

interface GlobalKPIs {
  globalMeanScore: number;
  totalResponses: number;
  recommendationScore: number;
  recommendationPercentage: number;
  intervenantsSatisfaction: number;
  globalStd: number;
  excellentSessionsCount: number;
}

interface CriterionDetail {
  criterion: string;
  name: string;
  score: number;
  status: string;
}

interface SessionStat {
  session: number;
  meanScore: number;
  responses: number;
  criterionScores: Record<string, number>;
}

interface BestWorstSession {
  session: number;
  meanScore: number;
  responses: number;
}

interface DashboardData {
  globalKPIs: GlobalKPIs;
  criteriaDetail: CriterionDetail[];
  sessionStats: SessionStat[];
  bestSession: BestWorstSession;
  worstSession: BestWorstSession;
  excellentSessions: Array<{ session: number; meanScore: number }>;
  responseDistribution: Array<{ score: number; count: number }>;
  evaluationsCount: number;
  uniqueSessionsCount: number;
}

interface SessionData {
  session: number;
  responsesCount: number;
  sessionMeanScore: number;
  criterionScores: Array<{ criterion: string; name: string; score: number }>;
  recommendationStats: {
    mean: number;
    strongRecommendations: number;
    weakRecommendations: number;
  };
  recommendationDistribution: Record<number, number>;
  evaluations: Array<{
    id: string;
    date: string;
    scores: {
      attentes: number;
      pertinence: number;
      presentations: number;
      intervenants: number;
      connaissances: number;
      moderation: number;
      echanges: number;
      logistique: number;
      defi_pays: number;
      recommandation: number;
    };
  }>;
}

interface Evaluation {
  id: string;
  index: number;
  numero_session: number;
  date_soumission: string;
  scores: {
    attentes: number;
    pertinence: number;
    presentations: number;
    intervenants: number;
    connaissances: number;
    moderation: number;
    echanges: number;
    logistique: number;
    defi_pays: number;
    recommandation: number;
  };
}

interface PaginationData {
  data: Evaluation[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export default function Dashboard() {
  const [kpiData, setKpiData] = useState<DashboardData | null>(null);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [selectedSession, setSelectedSession] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [evaluationsData, setEvaluationsData] = useState<Evaluation[]>([]);
  const [evaluationsLoading, setEvaluationsLoading] = useState(false);
  const [evaluationsError, setEvaluationsError] = useState<string | null>(null);
  const [evaluationsTotal, setEvaluationsTotal] = useState(0);
  const [evaluationsTotalPages, setEvaluationsTotalPages] = useState(0);

  // Fetch global KPIs
  const fetchKPIs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/dashboard/kobotoolbox', {
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Failed to fetch KPIs');
      const data: DashboardData = await response.json();
      setKpiData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch session data
  const fetchSessionData = async (sessionId: string) => {
    try {
      setSessionLoading(true);
      setError(null);
      const response = await fetch(`/api/dashboard/kobotoolbox/session?sessionId=${sessionId}`, {
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Failed to fetch session data');
      const data: SessionData = await response.json();
      setSessionData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setSessionLoading(false);
    }
  };

  // Fetch evaluations with pagination
  const fetchEvaluations = async (page: number, sessionId?: string) => {
    try {
      setEvaluationsLoading(true);
      setEvaluationsError(null);
      let url = `/api/dashboard/evaluations?page=${page}&pageSize=${itemsPerPage}`;
      if (sessionId) url += `&sessionId=${sessionId}`;
      const response = await fetch(url, {
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Failed to fetch evaluations');
      const data: PaginationData = await response.json();
      setEvaluationsData(data.data);
      setEvaluationsTotal(data.pagination.total);
      setEvaluationsTotalPages(data.pagination.totalPages);
    } catch (err) {
      setEvaluationsError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setEvaluationsLoading(false);
    }
  };

  useEffect(() => {
    fetchKPIs();
    fetchEvaluations(1);
  }, []);

  useEffect(() => {
    if (selectedSession) {
      fetchSessionData(selectedSession);
      fetchEvaluations(1, selectedSession);
      setCurrentPage(1);
    } else {
      fetchEvaluations(1);
    }
  }, [selectedSession]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    fetchEvaluations(newPage, selectedSession);
  };

  const getScoreColor = (score: number) => {
    if (score >= 3.5) return COLOR_VERT_MENTHE;
    if (score >= 2.5) return COLOR_BLEU_CERULEEN;
    return COLOR_SESSION_A_AMELIORER;
  };

  const getScoreBadge = (score: number) => {
    if (score >= 3.5)
      return (
        <Badge style={{ backgroundColor: COLOR_VERT_MENTHE, color: 'white' }}>Bon</Badge>
      );
    if (score >= 2.5)
      return (
        <Badge style={{ backgroundColor: COLOR_BLEU_CERULEEN, color: 'white' }}>
          Moyen
        </Badge>
      );
    return (
      <Badge style={{ backgroundColor: COLOR_SESSION_A_AMELIORER, color: 'white' }}>
        À améliorer
      </Badge>
    );
  };

  const getScoreIcon = (score: number) => {
    if (score >= 3.5) return <CheckCircle size={20} color={COLOR_VERT_MENTHE} />;
    if (score >= 2.5) return <Activity size={20} color={COLOR_BLEU_CERULEEN} />;
    return <TrendingUp size={20} color={COLOR_SESSION_A_AMELIORER} />;
  };

  const sessionChartData = kpiData?.sessionStats.map((s) => ({
    session: `Session ${s.session}`,
    score: s.meanScore,
  }));

  const criteriaChartData = kpiData?.criteriaDetail.map((c) => ({
    name: c.name,
    score: c.score,
  }));

  const sessionRecommendationChartData = sessionData
    ? Object.entries(sessionData.recommendationDistribution).map(([key, value]) => ({
        score: `Note ${key}`,
        count: value,
      }))
    : [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Card className="max-w-md border-red-200">
          <CardContent className="pt-6">
            <p className="text-red-600 dark:text-red-400 text-center">Erreur: {error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 shadow-sm border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white" style={{ color: COLOR_BLEU_NUIT }}>
              ICE 2026 Dashboard
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Analyse des évaluations de session
            </p>
          </div>
          <img
            src="/logo_aaea.jpg"
            alt="Logo AAEA"
            className="h-24 w-auto object-contain"
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <Tabs defaultValue="global" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="global">Vue Globale</TabsTrigger>
            <TabsTrigger value="session">Analyse par Session</TabsTrigger>
          </TabsList>

          {/* Global View */}
          <TabsContent value="global" className="space-y-6">
            {/* Section 1: 4 Cards KPIs principaux */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-l-4" style={{ borderLeftColor: COLOR_BLEU_NUIT }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Score Moyen Global
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-3xl font-bold" style={{ color: COLOR_BLEU_NUIT }}>
                      {kpiData?.globalKPIs.globalMeanScore.toFixed(2)}
                    </span>
                    <Activity size={24} style={{ color: COLOR_BLEU_NUIT }} />
                  </div>
                  <Progress value={(kpiData?.globalKPIs.globalMeanScore || 0) * 20} className="h-2" />
                </CardContent>
              </Card>

              <Card className="border-l-4" style={{ borderLeftColor: COLOR_BLEU_CERULEEN }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Réponses Totales
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-bold" style={{ color: COLOR_BLEU_CERULEEN }}>
                      {kpiData?.globalKPIs.totalResponses}
                    </span>
                    <Users size={24} style={{ color: COLOR_BLEU_CERULEEN }} />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4" style={{ borderLeftColor: COLOR_VERT_MENTHE }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Score Recommandation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-bold" style={{ color: COLOR_VERT_MENTHE }}>
                      {kpiData?.globalKPIs.recommendationScore.toFixed(2)}
                    </span>
                    <Star size={24} style={{ color: COLOR_VERT_MENTHE }} />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4" style={{ borderLeftColor: COLOR_BLEU_NUIT }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Satisfaction Intervenants
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-3xl font-bold" style={{ color: COLOR_BLEU_NUIT }}>
                      {kpiData?.globalKPIs.intervenantsSatisfaction.toFixed(2)}
                    </span>
                    <Users size={24} style={{ color: COLOR_BLEU_NUIT }} />
                  </div>
                  <Progress value={(kpiData?.globalKPIs.intervenantsSatisfaction || 0) * 20} className="h-2" />
                </CardContent>
              </Card>
            </div>

            {/* Section 2: 2 Graphiques BarChart */}
            <div className="space-y-6">
              {/* Distribution par Critère */}
              <Card>
                <CardHeader>
                  <CardTitle style={{ color: COLOR_BLEU_NUIT }}>Distribution par Critère</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={500}>
                    <BarChart data={criteriaChartData} layout="vertical" margin={{ left: 20, right: 20, top: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 14 }} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={240}
                        tick={{ fontSize: 14 }}
                        tickLine={false}
                        interval={0}
                      />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="score" fill={COLOR_BLEU_CERULEEN} name="Score" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Score Moyen par Session */}
              <Card>
                <CardHeader>
                  <CardTitle style={{ color: COLOR_BLEU_NUIT }}>Score Moyen par Session</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={sessionChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="session" />
                      <YAxis domain={[0, 5]} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="score" fill={COLOR_BLEU_NUIT} name="Score" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Section 3: Liste des 10 Critères */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: COLOR_BLEU_NUIT }}>Critères d'Évaluation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {kpiData?.criteriaDetail.map((criterion) => (
                    <div
                      key={criterion.criterion}
                      className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg"
                    >
                      <div className="flex-shrink-0">{getScoreIcon(criterion.score)}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-slate-900 dark:text-white">
                            {criterion.name}
                          </span>
                          <span className="text-lg font-bold" style={{ color: getScoreColor(criterion.score) }}>
                            {criterion.score.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          {getScoreBadge(criterion.score)}
                          <Progress value={criterion.score * 20} className="h-2 w-48" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Section 4: 3 Cards Session */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-l-4" style={{ borderLeftColor: COLOR_VERT_MENTHE }}>
                <CardHeader>
                  <CardTitle className="text-sm font-medium" style={{ color: COLOR_VERT_MENTHE }}>
                    Meilleure Session
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2" style={{ color: COLOR_VERT_MENTHE }}>
                    Session {kpiData?.bestSession.session}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    Score: {kpiData?.bestSession.meanScore.toFixed(2)} |{' '}
                    {kpiData?.bestSession.responses} réponses
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4" style={{ borderLeftColor: COLOR_SESSION_A_AMELIORER }}>
                <CardHeader>
                  <CardTitle className="text-sm font-medium" style={{ color: COLOR_SESSION_A_AMELIORER }}>
                    Pire Session
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2" style={{ color: COLOR_SESSION_A_AMELIORER }}>
                    Session {kpiData?.worstSession.session}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    Score: {kpiData?.worstSession.meanScore.toFixed(2)} |{' '}
                    {kpiData?.worstSession.responses} réponses
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4" style={{ borderLeftColor: COLOR_VERT_MENTHE }}>
                <CardHeader>
                  <CardTitle className="text-sm font-medium" style={{ color: COLOR_VERT_MENTHE }}>
                    Sessions Excellent
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2" style={{ color: COLOR_VERT_MENTHE }}>
                    {kpiData?.excellentSessionsCount}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    Sessions avec score ≥ 4.0
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Session Analysis View */}
          <TabsContent value="session" className="space-y-6">
            {/* Section 1: Select Session */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: COLOR_BLEU_NUIT }}>Sélection de Session</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedSession} onValueChange={setSelectedSession}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionner une session..." />
                  </SelectTrigger>
                  <SelectContent>
                    {kpiData?.sessionStats.map((session) => (
                      <SelectItem key={session.session} value={session.session.toString()}>
                        Session {session.session} ({session.responses} réponses)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {sessionData && (
              <>
                {/* Section 2: 4 Cards Session */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Score Moyen Session
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <span className="text-3xl font-bold" style={{ color: COLOR_BLEU_NUIT }}>
                        {sessionData.sessionMeanScore.toFixed(2)}
                      </span>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Nombre de Réponses
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <span className="text-3xl font-bold" style={{ color: COLOR_BLEU_CERULEEN }}>
                        {sessionData.responsesCount}
                      </span>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Score Recommandation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <span className="text-3xl font-bold" style={{ color: COLOR_VERT_MENTHE }}>
                        {sessionData.recommendationStats.mean.toFixed(2)}
                      </span>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Recommandations Fortes
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <span className="text-3xl font-bold" style={{ color: COLOR_VERT_MENTHE }}>
                        {sessionData.recommendationStats.strongRecommendations}
                      </span>
                    </CardContent>
                  </Card>
                </div>

                {/* Recommendation Distribution Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle style={{ color: COLOR_BLEU_NUIT }}>
                      Distribution des Recommandations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={sessionRecommendationChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="score" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" fill={COLOR_VERT_MENTHE} name="Nombre" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Section 3: Tableau 10 Critères */}
                <Card>
                  <CardHeader>
                    <CardTitle style={{ color: COLOR_BLEU_NUIT }}>
                      Critères - Session {sessionData.session}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Critère</TableHead>
                          <TableHead className="text-right">Score</TableHead>
                          <TableHead className="text-center">Statut</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sessionData.criterionScores.map((criterion) => (
                          <TableRow key={criterion.criterion}>
                            <TableCell className="font-medium">{criterion.name}</TableCell>
                            <TableCell className="text-right font-bold">
                              {criterion.score.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-center">{getScoreBadge(criterion.score)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Evaluations Table with Pagination */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: COLOR_BLEU_NUIT }}>Évaluations</CardTitle>
                <CardDescription>
                  {evaluationsTotal} évaluations au total
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Session</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Attentes</TableHead>
                        <TableHead className="text-right">Pertinence</TableHead>
                        <TableHead className="text-right">Présentations</TableHead>
                        <TableHead className="text-right">Intervenants</TableHead>
                        <TableHead className="text-right">Connaissances</TableHead>
                        <TableHead className="text-right">Modulation</TableHead>
                        <TableHead className="text-right">Échanges</TableHead>
                        <TableHead className="text-right">Logistique</TableHead>
                        <TableHead className="text-right">Défi Pays</TableHead>
                        <TableHead className="text-right">Recommandation</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {evaluationsLoading ? (
                        <TableRow>
                          <TableCell colSpan={13} className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto"></div>
                          </TableCell>
                        </TableRow>
                      ) : evaluationsError ? (
                        <TableRow>
                          <TableCell colSpan={13} className="text-center py-8 text-red-600">
                            {evaluationsError}
                          </TableCell>
                        </TableRow>
                      ) : evaluationsData.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={13} className="text-center py-8 text-slate-600">
                            Aucune évaluation
                          </TableCell>
                        </TableRow>
                      ) : (
                        evaluationsData.map((evaluation) => (
                          <TableRow key={evaluation.id}>
                            <TableCell className="font-medium">
                              Session {evaluation.numero_session}
                            </TableCell>
                            <TableCell>
                              {new Date(evaluation.date_soumission).toLocaleDateString('fr-FR')}
                            </TableCell>
                            <TableCell className="text-right">{evaluation.scores.attentes}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.pertinence}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.presentations}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.intervenants}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.connaissances}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.moderation}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.echanges}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.logistique}</TableCell>
                            <TableCell className="text-right">{evaluation.scores.defi_pays}</TableCell>
                            <TableCell className="text-right font-bold">{evaluation.scores.recommandation}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    Page {currentPage} sur {evaluationsTotalPages}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!evaluationsData[0] || currentPage === 1}
                      className="px-4 py-2 bg-slate-200 dark:bg-slate-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-300 dark:hover:bg-slate-600"
                    >
                      Précédent
                    </button>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!evaluationsData[0] || currentPage >= evaluationsTotalPages}
                      className="px-4 py-2 bg-slate-200 dark:bg-slate-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-300 dark:hover:bg-slate-600"
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            © 2026 ICE - Application d'Évaluation des Sessions
          </p>
        </div>
      </footer>
    </div>
  );
}
