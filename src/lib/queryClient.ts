import { QueryClient } from '@tanstack/react-query';

/**
 * Shared client. Exported as a module singleton (rather than created inline in
 * App) so non-React code such as ExportService can read and populate the same
 * cache the components use.
 */
export const queryClient = new QueryClient();
