import type { Room as ApiRoom } from '#shared/types/room'

/** Only the archived sections/backup-home snapshot still imports this path;
 *  live code uses #shared/types/room. */
export type Room = Omit<ApiRoom, 'overview' | 'featureGroups'>
