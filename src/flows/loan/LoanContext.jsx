import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import * as loanService from '../../services/loan.js';
import AppBar from '../../components/AppBar.jsx';
import Notice from '../../components/Notice.jsx';

const LoanContext = createContext(null);

export function LoanProvider({ children }) {
  const { fileNo } = useParams();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(Boolean(fileNo));
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');

  const load = useCallback(async () => {
    if (!fileNo) return;
    setLoading(true);
    setError('');
    setErrorCode('');
    const res = await loanService.getLoanFile(fileNo);
    if (!res.ok) {
      setError(res.message || 'Customer file not found.');
      setErrorCode(res.code || '');
      setFile(null);
    } else {
      setFile(res.data);
    }
    setLoading(false);
  }, [fileNo]);

  useEffect(() => {
    load();
  }, [load]);

  const updateFile = useCallback(
    async (patch) => {
      if (!fileNo) return { ok: false, code: 'NO_FILE', message: 'No active loan file.' };
      const res = await loanService.saveLoanStep(fileNo, patch);
      if (res.ok) setFile(res.data);
      return res;
    },
    [fileNo],
  );

  if (loading) {
    return (
      <>
        <AppBar title="New Finance" showBack backTo="/files" showActions={false} />
        <main className="screen-scroll">
          <div className="loan-body">
            <p className="form-hint">Loading file {fileNo}...</p>
          </div>
        </main>
      </>
    );
  }

  if (!loading && errorCode === 'SESSION_EXPIRED') {
    return <Navigate to="/login" replace />;
  }

  if (error || !file) {
    return (
      <>
        <AppBar title="New Finance" showBack backTo="/files" showActions={false} />
        <main className="screen-scroll">
          <div className="loan-body">
            <Notice tone="error">{error || 'Customer file not found.'}</Notice>
          </div>
        </main>
      </>
    );
  }

  return (
    <LoanContext.Provider value={{ file, fileNo, updateFile, reload: load }}>
      {children}
    </LoanContext.Provider>
  );
}

export function useLoan() {
  const ctx = useContext(LoanContext);
  if (!ctx) throw new Error('useLoan must be used inside LoanProvider');
  return ctx;
}
