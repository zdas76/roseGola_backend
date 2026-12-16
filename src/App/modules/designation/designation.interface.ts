export interface CreateDesignationPayload {
  name: string;
  qualification?: string | null;
  responsibility?: string | null;
}

export interface UpdateDesignationPayload {
  name?: string;
  qualification?: string | null;
  responsibility?: string | null;
}
