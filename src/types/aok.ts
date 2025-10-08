export interface AokStatus {
  ownerId: string;
  createdAt: string;
  lastSeenAt: string;
  tokenIssuedAt: string;
  tokenVersion: number;
  daysUntilExpiration: number;
  willRotateSoon: boolean;
  isRevoked: boolean;
  payoutMethodCount: number;
  lastSeenIp?: string;
  lastSeenUserAgent?: string;
}

export interface AokHealth {
  status: 'healthy' | 'error';
  hasOwner: boolean;
  timestamp: string;
}
