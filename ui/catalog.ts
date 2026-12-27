// Generated from a prepared pql query (pql-prepare). Do not edit.

import { pqlQuery, type PqlTypedQuery } from "psio/pql-runtime";

/** The variables of the query: what `request` takes. */
export interface CatalogVariables {
  /** `$before: Int!` */
  before: number;
}

/** The data of the answer: what `read` gives as `data`. */
export interface CatalogData {
  catalog: {
    next: number | null;
    editions: {
      id: number;
      publisher: {
        value: bigint;
      };
      project: string;
      version: string;
      title: string;
      summary: string;
      license: string;
      cid: Uint8Array;
      repository: string;
      revision: Uint8Array;
      digest: Uint8Array;
    }[];
  };
}

/** The prepared query as `pqlQuery` takes it (for a page that reads scalars of its own: `pqlQuery(catalogArtifact, { scalars })`). */
export const catalogArtifact =
  "cHFsYQEuAAAAcAEAAREAAAAAMA4AAIMBAAAQCwAAAAEAAgADAAQABQAGAAcACAAJAAoAAQAAABzWASNoch9qOQMAAHsiayI6WyJjYXRhbG9nIiwibmV4dCIsImVkaXRpb25zIiwiaWQiLCJwdWJsaXNoZXIiLCJwcm9qZWN0IiwidmVyc2lvbiIsInRpdGxlIiwic3VtbWFyeSIsImxpY2Vuc2UiLCJjaWQiLCJyZXBvc2l0b3J5IiwicmV2aXNpb24iLCJkaWdlc3QiXSwidSI6WzAsMyw0LDYsNyw4LDksMTAsMTEsMTIsMTMsMTQsMTUsMTZdLCJwIjpbMSwyNCwxLDQ4LDEsNTMsMSw2MiwxLDY1LDEsNzUsMSw4MywxLDkxLDEsOTcsMSwxMDUsMSwxMTMsMSwxMTcsMSwxMjgsMSwxMzddLCJ2IjpbWyJiZWZvcmUiLDEsMyw0XV0sIm4iOlt7ImsiOiJyIiwidyI6NCwibSI6W1siY2F0YWxvZyIsMSwtMSwwXV0sImgiOjF9LHsiayI6InIiLCJ3Ijo0LCJtIjpbWyJuZXh0IiwyLC0xLDFdLFsiZWRpdGlvbnMiLDQsLTEsMF1dLCJoIjoxfSx7ImsiOiJvIiwidCI6M30seyJrIjoiaSIsInMiOjR9LHsiayI6ImwiLCJ0Ijo1LCJ3Ijo0LCJmIjotMX0seyJrIjoiciIsInciOjQsIm0iOltbImlkIiwzLDQsMF0sWyJwdWJsaXNoZXIiLDgsOCwwXSxbInByb2plY3QiLDksLTEsMF0sWyJ2ZXJzaW9uIiw5LC0xLDBdLFsidGl0bGUiLDksLTEsMF0sWyJzdW1tYXJ5Iiw5LC0xLDBdLFsibGljZW5zZSIsOSwtMSwwXSxbImNpZCIsMTAsLTEsMF0sWyJyZXBvc2l0b3J5Iiw5LC0xLDBdLFsicmV2aXNpb24iLDEwLC0xLDBdLFsiZGlnZXN0IiwxMCwtMSwwXV0sImgiOjF9LHsiayI6InIiLCJ3IjoxLCJtIjpbWyJ2YWx1ZSIsNyw4LDBdXX0seyJrIjoiaSIsInMiOjh9LHsiayI6ImMiLCJpIjoiQWNjb3VudE51bWJlciIsInQiOjZ9LHsiayI6InMifSx7ImsiOiJ5In1dLCJkIjowLCJoIjozMjMzODY3MTAzfQ==";

/**
 * The query, prepared:
 *
 *     query($before: Int!) { catalog(before:$before){next editions{id publisher project version title summary license cid repository revision digest}}}
 */
export const catalogQuery: PqlTypedQuery<CatalogVariables, CatalogData> = /* @__PURE__ */ pqlQuery(catalogArtifact);
