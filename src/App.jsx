import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme/theme';

// Layout & Protection
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Auth
import LoginPage from './pages/auth/LoginPage';

// Dashboard
import DashboardPage from './pages/dashboard/DashboardPage';

// Users
import UsersListPage from './pages/users/UsersListPage';
import UserDetailPage from './pages/users/UserDetailPage';
import UserCreatePage from './pages/users/UserCreatePage';
import UserEditPage from './pages/users/UserEditPage';

// Loans & Applications
import LoansListPage from './pages/loans/LoansListPage';
import LoanDetailPage from './pages/loans/LoanDetailPage';
import LoanSchedulePage from './pages/loans/LoanSchedulePage';
import LoanDisbursePage from './pages/loans/LoanDisbursePage';
import ApplicationsListPage from './pages/applications/ApplicationsListPage';
import ApplicationReviewPage from './pages/applications/ApplicationReviewPage';

// Categories
import LoanCategoriesListPage from './pages/categories/LoanCategoriesListPage';
import LoanCategoryDetailPage from './pages/categories/LoanCategoryDetailPage';
import LoanCategoryCreatePage from './pages/categories/LoanCategoryCreatePage';
import LoanCategoryEditPage from './pages/categories/LoanCategoryEditPage';

// Banks
import BanksListPage from './pages/banks/BanksListPage';
import BankFormPage from './pages/banks/BankFormPage';

// Repayments
import RepaymentsListPage from './pages/repayments/RepaymentsListPage';
import RecordRepaymentPage from './pages/repayments/RecordRepaymentPage';

// Config
import LoanConfigPage from './pages/settings/LoanConfigPage';
import LoanConfigEditPage from './pages/settings/LoanConfigEditPage';
import AppVersionConfigPage from './pages/settings/AppVersionConfigPage';
import AppVersionConfigEditPage from './pages/settings/AppVersionConfigEditPage';

// KYC
import KycListPage from './pages/kyc/KycListPage';
import KycReviewPage from './pages/kyc/KycReviewPage';

// Transactions
import TransactionsListPage from './pages/transactions/TransactionsListPage';
import TransactionDetailPage from './pages/transactions/TransactionDetailPage';
import TransactionCreatePage from './pages/transactions/TransactionCreatePage';

// Announcements
import AnnouncementsListPage from './pages/announcements/AnnouncementsListPage';
import AnnouncementDetailPage from './pages/announcements/AnnouncementDetailPage';
import AnnouncementCreatePage from './pages/announcements/AnnouncementCreatePage';
import AnnouncementEditPage from './pages/announcements/AnnouncementEditPage';

// Reports
import ReportsPage from './pages/reports/ReportsPage';

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Users */}
              <Route path="/users" element={<UsersListPage />} />
              <Route path="/users/create" element={<UserCreatePage />} />
              <Route path="/users/:id" element={<UserDetailPage />} />
              <Route path="/users/:id/edit" element={<UserEditPage />} />

              {/* Loans */}
              <Route path="/loans" element={<LoansListPage />} />
              <Route path="/loans/:id" element={<LoanDetailPage />} />
              <Route path="/loans/:id/schedule" element={<LoanSchedulePage />} />
              <Route path="/loans/:id/disburse" element={<LoanDisbursePage />} />

              {/* Loan Applications */}
              <Route path="/applications" element={<ApplicationsListPage />} />
              <Route path="/applications/:id/review" element={<ApplicationReviewPage />} />

              {/* Loan Categories */}
              <Route path="/loan-categories" element={<LoanCategoriesListPage />} />
              <Route path="/loan-categories/create" element={<LoanCategoryCreatePage />} />
              <Route path="/loan-categories/:id" element={<LoanCategoryDetailPage />} />
              <Route path="/loan-categories/:id/edit" element={<LoanCategoryEditPage />} />

              {/* Supported Banks */}
              <Route path="/banks" element={<BanksListPage />} />
              <Route path="/banks/create" element={<BankFormPage />} />
              <Route path="/banks/:id/edit" element={<BankFormPage />} />

              {/* Repayments */}
              <Route path="/repayments" element={<RepaymentsListPage />} />
              <Route path="/repayments/:loanId/record" element={<RecordRepaymentPage />} />

              {/* Loan Config */}
              <Route path="/loan-config" element={<LoanConfigPage />} />
              <Route path="/loan-config/edit" element={<LoanConfigEditPage />} />

              {/* App Version Config */}
              <Route path="/app-config" element={<AppVersionConfigPage />} />
              <Route path="/app-config/edit" element={<AppVersionConfigEditPage />} />

              {/* KYC */}
              <Route path="/kyc" element={<KycListPage />} />
              <Route path="/kyc/:id/review" element={<KycReviewPage />} />

              {/* Transactions */}
              <Route path="/transactions" element={<TransactionsListPage />} />
              <Route path="/transactions/create" element={<TransactionCreatePage />} />
              <Route path="/transactions/:id" element={<TransactionDetailPage />} />

              {/* Announcements */}
              <Route path="/notifications" element={<AnnouncementsListPage />} />
              <Route path="/notifications/create" element={<AnnouncementCreatePage />} />
              <Route path="/notifications/:id" element={<AnnouncementDetailPage />} />
              <Route path="/notifications/:id/edit" element={<AnnouncementEditPage />} />

              {/* Reports */}
              <Route path="/reports" element={<ReportsPage />} />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
