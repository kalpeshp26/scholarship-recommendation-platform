import React from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { useAuth } from './context/AuthContext.jsx';
import RecommendationsPage from './pages/Recommendations.jsx';
import LoginPage from './pages/Login.jsx';
import RegisterPage from './pages/Register.jsx';
import ProfileFormPage from './pages/ProfileForm.jsx';
import OpportunityDetailsPage from './pages/OpportunityDetails.jsx';
import AdminOpportunitiesTable from './pages/Admin/OpportunitiesTable.jsx';
import AdminOpportunityForm from './pages/Admin/OpportunityForm.jsx';
import FeedbackPage from './pages/Feedback.jsx';
import ContactPage from './pages/Contact.jsx';
import ChatbotWidget from './components/ChatbotWidget.jsx';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const Layout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="text-xl font-bold text-blue-600">
            ScholarMatch AI
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {user && user.role === 'student' && (
              <>
                <Link to="/dashboard" className="hover:text-blue-600">
                  Dashboard
                </Link>
                <Link to="/profile" className="hover:text-blue-600">
                  Profile
                </Link>
                <Link to="/recommendations" className="hover:text-blue-600">
                  Recommendations
                </Link>
              </>
            )}
            {user && user.role === 'admin' && (
              <>
                <Link to="/admin/opportunities" className="hover:text-blue-600">
                  Admin Opportunities
                </Link>
                <Link to="/admin/opportunities/new" className="hover:text-blue-600">
                  Add Opportunity
                </Link>
              </>
            )}
            {!user && (
              <>
                <Link to="/login" className="hover:text-blue-600">
                  Login
                </Link>
                <Link to="/register" className="hover:text-blue-600">
                  Register
                </Link>
              </>
            )}
            {user && (
              <button
                onClick={logout}
                className="px-3 py-1 text-xs rounded bg-red-500 text-white hover:bg-red-600"
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
      <ChatbotWidget />
    </div>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = React.useState(null);
  const [stats, setStats] = React.useState({
    total: 0,
    scholarships: 0,
    internships: 0,
    hackathons: 0,
  });
  const [recent, setRecent] = React.useState([]);
  const [sources, setSources] = React.useState([]);

  React.useEffect(() => {
    let mounted = true;
    import('./api/client.js').then(async ({ default: api }) => {
      try {
        const [profileRes, oppRes, sourceRes] = await Promise.all([
          api.get('/profile/me').catch(() => null),
          api.get('/opportunities').catch(() => ({ data: [] })),
          api.get('/sources').catch(() => ({ data: { data: [] } })),
        ]);
        if (!mounted) return;
        if (profileRes) setProfile(profileRes.data);
        const opportunities = oppRes.data || [];
        const scholarships = opportunities.filter((o) => o.type === 'scholarship').length;
        const internships = opportunities.filter((o) => o.type === 'internship').length;
        const hackathons = opportunities.filter((o) => o.type === 'hackathon').length;
        setStats({
          total: opportunities.length,
          scholarships,
          internships,
          hackathons,
        });
        setRecent(opportunities.slice(0, 5));
        setSources(sourceRes.data?.data || []);
      } catch {
        // ignore dashboard errors
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const completeness = React.useMemo(() => {
    if (!profile) return 30;
    const keys = [
      'college',
      'course',
      'branch',
      'year',
      'cgpa',
      'skills',
      'interests',
      'financialNeed',
      'familyIncome',
      'nationality',
      'domicileState',
    ];
    const filled = keys.filter((k) => {
      const v = profile[k];
      if (Array.isArray(v)) return v.length > 0;
      return v !== null && v !== undefined && v !== '';
    }).length;
    return Math.min(100, Math.round((filled / keys.length) * 100));
  }, [profile]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold mb-1">Welcome, {user?.name}</h1>
          <p className="text-gray-700 text-sm">
            This dashboard is tuned to your academic profile and scholarship preferences.
          </p>
        </div>
        {profile?.userPhotoUrl && (
          <img
            src={profile.userPhotoUrl}
            alt={user?.name}
            style={{ width: 56, height: 56, borderRadius: '9999px', objectFit: 'cover' }}
          />
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to="/profile"
          className="p-4 bg-white rounded shadow hover:shadow-md transition-shadow border border-gray-200"
        >
          <h2 className="font-semibold mb-1">Profile completeness</h2>
          <p className="text-sm text-gray-600 mb-2">
            {profile ? 'Update your details to improve match quality.' : 'Complete your profile to start getting matches.'}
          </p>
          <p className="text-xs text-gray-500">
            College: {profile?.college || 'Not set'} · Year: {profile?.year || '—'} · CGPA:{' '}
            {profile?.cgpa ?? '—'}
          </p>
        </Link>
        <Link
          to="/recommendations"
          className="p-4 bg-white rounded shadow hover:shadow-md transition-shadow border border-gray-200"
        >
          <h2 className="font-semibold mb-1">AI Recommendations</h2>
          <p className="text-sm text-gray-600">
            View ranked scholarships, hackathons, internships and competitions tailored to you.
          </p>
        </Link>
        <div className="p-4 bg-white rounded shadow hover:shadow-md transition-shadow border border-gray-200">
          <h2 className="font-semibold mb-1">Profile completeness</h2>
          <p className="text-sm text-gray-600 mb-2">
            Keep your academic and financial information up to date.
          </p>
          <div className="flex items-center gap-3">
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '9999px',
                border: '3px solid #2563eb',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 600,
                color: '#111827',
              }}
            >
              {completeness}%
            </div>
            <p className="text-xs text-gray-500">
              We use profile completeness to power better AI matches. Aim for at least 80%.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mt-4">
        <div className="p-4 bg-white rounded shadow border border-gray-200">
          <h2 className="font-semibold mb-2">Opportunity overview</h2>
          <p className="text-xs text-gray-500 mb-2">Counts are based on real, ingested data.</p>
          <div className="space-y-1 text-sm text-gray-700">
            <p>Total opportunities: {stats.total}</p>
            <p>Scholarships: {stats.scholarships}</p>
            <p>Internships: {stats.internships}</p>
            <p>Hackathons: {stats.hackathons}</p>
          </div>
        </div>
        <div className="p-4 bg-white rounded shadow border border-gray-200">
          <h2 className="font-semibold mb-2">Recently added</h2>
          <ul className="text-xs text-gray-700 space-y-1">
            {recent.map((o) => (
              <li key={o._id}>
                <span className="font-semibold">{o.title}</span> ·{' '}
                <span className="capitalize">{o.type}</span>
              </li>
            ))}
            {recent.length === 0 && (
              <li className="text-gray-500">No opportunities ingested yet.</li>
            )}
          </ul>
        </div>
        <div className="p-4 bg-white rounded shadow border border-gray-200">
          <h2 className="font-semibold mb-2">Data sources</h2>
          <ul className="text-xs text-gray-700 space-y-1">
            {sources.map((s) => (
              <li key={s.id} className="flex items-center justify-between">
                <span>{s.name}</span>
                <span
                  className="px-2 py-0.5 rounded text-xs"
                  style={{
                    backgroundColor:
                      s.status === 'active' ? 'rgba(16,185,129,0.1)' : 'rgba(249,115,22,0.1)',
                    color: s.status === 'active' ? '#047857' : '#c2410c',
                  }}
                >
                  {s.status === 'active' ? 'active' : 'temporarily unavailable'}
                </span>
              </li>
            ))}
            {sources.length === 0 && (
              <li className="text-gray-500">Checking sources...</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute roles={['student']}>
              <ProfileFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recommendations"
          element={
            <ProtectedRoute roles={['student']}>
              <RecommendationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/opportunity/:id"
          element={
            <ProtectedRoute>
              <OpportunityDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/opportunities"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminOpportunitiesTable />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/opportunities/new"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminOpportunityForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/opportunities/:id"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminOpportunityForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/feedback"
          element={
            <ProtectedRoute>
              <FeedbackPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contact"
          element={
            <ProtectedRoute>
              <ContactPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Layout>
  );
}

export default App;

