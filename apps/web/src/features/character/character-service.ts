import type { Character, ValidateParams } from "./character-types";
import type { ApiResponse } from "../../lib/api-types";
import { api } from "../../lib/api";

interface ValidateData {
  characterId: number;
}

interface ValidateResponse extends ApiResponse<ValidateData> {
  message: string;
}

type CharactersResponse = ApiResponse<Character[]>;

const basePath = "/characters";

const getCharacters = async (): Promise<Character[]> => {
  const res = await api.get<CharactersResponse>(basePath);
  return res.data.data;
};

const validateCharacter = async (
  params: ValidateParams,
): Promise<ValidateResponse> => {
  const res = await api.post<ValidateResponse>(`${basePath}/validate`, params);

  return res.data;
};

export { getCharacters, validateCharacter };
