import { isRecord, requestJson } from './http'
import type { UserSummary } from '../types/user'

type UsersResponse = {
  users: UserSummary[]
}

function isUserSummary(value: unknown): value is UserSummary {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.firstName === 'string' &&
    typeof value.lastName === 'string'
  )
}

function isUsersResponse(value: unknown): value is UsersResponse {
  return isRecord(value) && Array.isArray(value.users) && value.users.every(isUserSummary)
}

export async function fetchUsers(): Promise<UserSummary[]> {
  const response = await requestJson(
    'https://dummyjson.com/users?limit=0&select=id,firstName,lastName',
  )

  if (!isUsersResponse(response)) {
    throw new Error('The Users API returned an invalid response.')
  }

  return response.users
}

export const usersQueryKey = ['users'] as const
