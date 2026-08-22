import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { ProtectedRoute, PublicOnlyRoute } from "./context/ProtectedRoute";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AccountDetailPage } from "./pages/AccountDetailPage";
import { StatementPage } from "./pages/StatementPage";
import { TransferPage } from "./pages/TransferPage";
import { TransactionDetailPage } from "./pages/TransactionDetailPage";
import { LoansPage } from "./pages/LoansPage";
import { LearnPage } from "./pages/LearnPage";

function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/accounts/:id" element={<AccountDetailPage />} />
          <Route path="/accounts/:id/statement" element={<StatementPage />} />
          <Route path="/transfer" element={<TransferPage />} />
          <Route path="/transactions/:entryId" element={<TransactionDetailPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route path="/learn" element={<LearnPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
