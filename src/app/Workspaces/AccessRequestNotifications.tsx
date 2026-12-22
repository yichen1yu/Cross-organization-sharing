import * as React from 'react';
import { Alert, AlertActionCloseButton, AlertActionLink, AlertGroup } from '@patternfly/react-core';

const STORAGE_KEY = 'workspace-access-requests';
const UNDO_WINDOW_MS = 10_000;
const REQUEST_EXPIRY_MS = 30 * 24 * 60 * 60 * 1000;

export type AccessRequest = {
  id: string;
  organization: string;
  location: 'within' | 'outside';
  roles: string[];
  groups: string[];
  details: string;
  duration: { permanent: boolean; startDate: string; endDate: string };
  acceptedAt: number;
  expiresAt: number;
  status: 'sending' | 'sent' | 'undone';
  visible: boolean;
  lateUndo?: boolean;
};

type NewAccessRequest = Pick<AccessRequest, 'organization' | 'location' | 'roles' | 'groups' | 'details' | 'duration'>;

const readRequests = (): AccessRequest[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const AccessRequestContext = React.createContext<{ submit: (request: NewAccessRequest) => void; requests: AccessRequest[] } | null>(null);

export const useSubmitAccessRequest = () => {
  const context = React.useContext(AccessRequestContext);
  if (!context) throw new Error('useSubmitAccessRequest must be used within AccessRequestProvider');
  return context.submit;
};

export const useAccessRequests = () => {
  const context = React.useContext(AccessRequestContext);
  if (!context) throw new Error('useAccessRequests must be used within AccessRequestProvider');
  return context.requests;
};

export const AccessRequestProvider: React.FunctionComponent<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = React.useState<AccessRequest[]>(readRequests);
  const requestsRef = React.useRef(requests);

  const commit = React.useCallback((next: AccessRequest[]) => {
    requestsRef.current = next;
    setRequests(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The prototype can still show the result while this page remains open.
    }
  }, []);

  const submit = React.useCallback((request: NewAccessRequest) => {
    const acceptedAt = Date.now();
    commit([...requestsRef.current, {
      ...request,
      id: `${acceptedAt}-${Math.random().toString(36).slice(2)}`,
      acceptedAt,
      expiresAt: acceptedAt + REQUEST_EXPIRY_MS,
      status: 'sending',
      visible: true,
    }]);
  }, [commit]);

  React.useEffect(() => {
    const pending = requests.filter((request) => request.status === 'sending');
    if (!pending.length) return;
    const nextDeadline = Math.min(...pending.map((request) => request.acceptedAt + UNDO_WINDOW_MS));
    const timer = window.setTimeout(() => {
      const now = Date.now();
      commit(requestsRef.current.map((request) => request.status === 'sending' && now >= request.acceptedAt + UNDO_WINDOW_MS
        ? { ...request, status: 'sent', visible: true }
        : request));
    }, Math.max(0, nextDeadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [requests, commit]);

  React.useEffect(() => {
    const syncRequests = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        const next = readRequests();
        requestsRef.current = next;
        setRequests(next);
      }
    };
    window.addEventListener('storage', syncRequests);
    return () => window.removeEventListener('storage', syncRequests);
  }, []);

  const undo = (id: string) => {
    const now = Date.now();
    commit(requestsRef.current.map((request) => {
      if (request.id !== id || request.status !== 'sending') return request;
      return now < request.acceptedAt + UNDO_WINDOW_MS
        ? { ...request, status: 'undone', visible: true }
        : { ...request, status: 'sent', visible: true, lateUndo: true };
    }));
  };

  const dismiss = (id: string) => commit(requestsRef.current.map((request) =>
    request.id === id ? { ...request, visible: false } : request
  ));

  return (
    <AccessRequestContext.Provider value={{ submit, requests }}>
      <AlertGroup isToast isLiveRegion>
        {requests.filter((request) => request.visible).map((request) => (
          <Alert
            key={request.id}
            variant={request.status === 'sending' ? 'info' : request.lateUndo ? 'warning' : 'success'}
            title={request.status === 'sending'
              ? `Sending access request to ${request.organization}…`
              : request.status === 'undone'
                ? 'Access request undone.'
                : request.lateUndo
                  ? 'The access request was already sent.'
                  : `Access request sent to ${request.organization}.`}
            actionLinks={request.status === 'sending' ? <AlertActionLink onClick={() => undo(request.id)}>Undo the request</AlertActionLink> : undefined}
            actionClose={<AlertActionCloseButton onClose={() => dismiss(request.id)} />}
            timeout={request.status === 'sending' ? undefined : 6000}
            onTimeout={() => dismiss(request.id)}
          />
        ))}
      </AlertGroup>
      {children}
    </AccessRequestContext.Provider>
  );
};
