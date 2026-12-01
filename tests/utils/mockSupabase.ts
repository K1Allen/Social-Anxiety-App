import { vi } from "vitest";

function createTableQueryMock() {
  const query: {
    select: ReturnType<typeof vi.fn>;
    eq: ReturnType<typeof vi.fn>;
    maybeSingle: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    insert: ReturnType<typeof vi.fn>;
  } = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    maybeSingle: vi.fn(),
    update: vi.fn(() => query),
    insert: vi.fn(),
  };

  return query;
}

export function createSupabaseMock() {
  const consentQuery = createTableQueryMock();
  const questionnaireQuery = createTableQueryMock();

  const supabase = {
    auth: {
      getUser: vi.fn(),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      updateUser: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn((tableName: string) => {
      if (tableName === "consent_settings") {
        return consentQuery;
      }

      if (tableName === "questionnaire_responses") {
        return questionnaireQuery;
      }

      throw new Error(`Unexpected table: ${tableName}`);
    }),
  };

  return {
    supabase,
    consentQuery,
    questionnaireQuery,
  };
}

export function createRedirectError(path: string) {
  return new Error(`REDIRECT:${path}`);
}
