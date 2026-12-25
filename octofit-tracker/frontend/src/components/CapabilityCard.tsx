import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  children?: ReactNode;
  status?: ReactNode;
  error?: ReactNode;
};

export function CapabilityCard({ title, description, children, status, error }: Props) {
  return <section className="card h-100"><div className="card-body"><h2 className="h4">{title}</h2><p>{description}</p>{status && <p role="status">{status}</p>}{error && <p role="alert">{error}</p>}{children}</div></section>;
}
