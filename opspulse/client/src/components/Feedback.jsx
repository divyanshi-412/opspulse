export const ErrorBox = ({ message }) => (message ? <div className="alert" role="alert">{message}</div> : null);
export const Empty = ({ children }) => <div className="empty muted">{children}</div>;
