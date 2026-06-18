import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  type DocumentNode,
  type OperationVariables,
} from '@apollo/client'
import { getMainDefinition } from '@apollo/client/utilities'

export const GRAPHQL_API_URL = import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:4000/graphql'
export const isMockMode = import.meta.env.VITE_MOCK_API === 'true'

const authLink = new ApolloLink((operation, forward) => {
  const token = localStorage.getItem('auth_token')

  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  }))

  return forward(operation)
})

const httpLink = new HttpLink({ uri: GRAPHQL_API_URL })

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: ApolloLink.from([authLink, httpLink]),
})

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function clearAuthState() {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user_data')
}

function isMutation(document: DocumentNode) {
  const mainDefinition = getMainDefinition(document)

  return mainDefinition.kind === 'OperationDefinition' && mainDefinition.operation === 'mutation'
}

function getNetworkStatusCode(error: unknown) {
  if (!error || typeof error !== 'object' || !('networkError' in error)) {
    return undefined
  }

  const networkError = (error as { networkError?: { status?: number; statusCode?: number } }).networkError

  return networkError?.status ?? networkError?.statusCode
}

async function requestGraphql<TResult, TVariables extends OperationVariables>(document: DocumentNode, variables: TVariables) {
  try {
    const result = isMutation(document)
      ? await apolloClient.mutate<TResult, TVariables>({
          mutation: document,
          variables,
        })
      : await apolloClient.query<TResult, TVariables>({
          query: document,
          variables,
          fetchPolicy: 'network-only',
        })

    if (!result.data) {
      throw new Error('GraphQL operation returned no data')
    }

    return result.data
  } catch (error) {
    if (getNetworkStatusCode(error) === 401) {
      clearAuthState()
    }

    throw error
  }
}

export async function resolveGraphqlRequest<
  TOperationData,
  TResult,
  TVariables extends OperationVariables = Record<string, never>,
>(
  document: DocumentNode,
  variables: TVariables,
  select: (data: TOperationData) => TResult,
  mockFactory: () => TResult,
  delay = 180,
): Promise<TResult> {
  if (isMockMode) {
    return new Promise((resolve) => {
      window.setTimeout(() => resolve(clone(mockFactory())), delay)
    })
  }

  const data = await requestGraphql<TOperationData, TVariables>(document, variables)

  return select(data)
}
