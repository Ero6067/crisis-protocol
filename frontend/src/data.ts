// Loads the character list for the whole app, and the Team Tactic cards for their page, once per visit.
import { useRouteLoaderData } from "react-router";
import type { Character, TacticCard } from "../../shared/types";

let request: Promise<Character[]> | null = null;

/** Route loader for the root route. Fetches /api/characters the first time, then reuses the result. */
export const charactersLoader = (): Promise<Character[]> => {
  request ??= fetch("/api/characters")
    .then((res) => {
      if (!res.ok) throw new Error(`The API answered ${res.status}`);
      return res.json() as Promise<Character[]>;
    })
    .catch((err: unknown) => {
      request = null; // let the next attempt try again
      throw err;
    });
  return request;
};

/** The character list, for any screen under the root route. */
export const useCharacters = (): Character[] => {
  const characters = useRouteLoaderData<typeof charactersLoader>("root");
  if (!characters)
    throw new Error("useCharacters must be used under the root route");
  return characters;
};

let tacticsRequest: Promise<TacticCard[]> | null = null;

/** Route loader for the Team Tactics page. Fetches /api/tactics the first time, then reuses the result. */
export const tacticsLoader = (): Promise<TacticCard[]> => {
  tacticsRequest ??= fetch("/api/tactics")
    .then((res) => {
      if (!res.ok) throw new Error(`The API answered ${res.status}`);
      return res.json() as Promise<TacticCard[]>;
    })
    .catch((err: unknown) => {
      tacticsRequest = null; // let the next attempt try again
      throw err;
    });
  return tacticsRequest;
};
