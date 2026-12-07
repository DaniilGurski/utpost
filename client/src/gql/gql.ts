/* eslint-disable */
import * as types from "./graphql";
import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
  "\n    query GuideDetails($slug: String!) {\n      guide(slug: $slug) {\n        title\n        region\n        difficulty\n        lengthKm\n        body {\n          type\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n          items {\n            text\n            bold\n            italic\n            href\n          }\n        }\n        notices {\n          id\n          title\n          level\n          status\n          guideSlug\n          body {\n            runs {\n              text\n              bold\n              italic\n              href\n            }\n          }\n        }\n      }\n    }\n  ": typeof types.GuideDetailsDocument;
  "\n    query GuidesPage($preview: Boolean!) {\n      guides {\n        id\n        slug\n        title\n        region\n        difficulty\n        lengthKm\n        excerpt\n      }\n      notices(preview: $preview) {\n        id\n        title\n        level\n        status\n        guideSlug\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  ": typeof types.GuidesPageDocument;
  "\n    query GuidesForNewTour {\n      guides {\n        id\n        title\n        region\n        lengthKm\n        published\n      }\n    }\n  ": typeof types.GuidesForNewTourDocument;
  "\n    mutation CreateTour($tour: CreateTourInput!) {\n      createTour(tour: $tour) {\n        id\n      }\n    }\n  ": typeof types.CreateTourDocument;
  "\n    query MinaTurer {\n      tours(limit: 200) {\n        id\n        title\n        user {\n          id\n        }\n      }\n    }\n  ": typeof types.MinaTurerDocument;
  "\n    query TourDetails($id: ID!) {\n      tour(id: $id) {\n        title\n        distanceM\n        notes\n        logs {\n          recordedAt\n          elevationM\n          heartRate\n        }\n      }\n    }\n  ": typeof types.TourDetailsDocument;
  "\n    query Turer {\n      tours(limit: 50) {\n        id\n        title\n        distanceM\n        user {\n          displayName\n        }\n        guide {\n          title\n        }\n        photos {\n          id\n        }\n      }\n    }\n  ": typeof types.TurerDocument;
};
const documents: Documents = {
  "\n    query GuideDetails($slug: String!) {\n      guide(slug: $slug) {\n        title\n        region\n        difficulty\n        lengthKm\n        body {\n          type\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n          items {\n            text\n            bold\n            italic\n            href\n          }\n        }\n        notices {\n          id\n          title\n          level\n          status\n          guideSlug\n          body {\n            runs {\n              text\n              bold\n              italic\n              href\n            }\n          }\n        }\n      }\n    }\n  ":
    types.GuideDetailsDocument,
  "\n    query GuidesPage($preview: Boolean!) {\n      guides {\n        id\n        slug\n        title\n        region\n        difficulty\n        lengthKm\n        excerpt\n      }\n      notices(preview: $preview) {\n        id\n        title\n        level\n        status\n        guideSlug\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  ":
    types.GuidesPageDocument,
  "\n    query GuidesForNewTour {\n      guides {\n        id\n        title\n        region\n        lengthKm\n        published\n      }\n    }\n  ":
    types.GuidesForNewTourDocument,
  "\n    mutation CreateTour($tour: CreateTourInput!) {\n      createTour(tour: $tour) {\n        id\n      }\n    }\n  ":
    types.CreateTourDocument,
  "\n    query MinaTurer {\n      tours(limit: 200) {\n        id\n        title\n        user {\n          id\n        }\n      }\n    }\n  ":
    types.MinaTurerDocument,
  "\n    query TourDetails($id: ID!) {\n      tour(id: $id) {\n        title\n        distanceM\n        notes\n        logs {\n          recordedAt\n          elevationM\n          heartRate\n        }\n      }\n    }\n  ":
    types.TourDetailsDocument,
  "\n    query Turer {\n      tours(limit: 50) {\n        id\n        title\n        distanceM\n        user {\n          displayName\n        }\n        guide {\n          title\n        }\n        photos {\n          id\n        }\n      }\n    }\n  ":
    types.TurerDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query GuideDetails($slug: String!) {\n      guide(slug: $slug) {\n        title\n        region\n        difficulty\n        lengthKm\n        body {\n          type\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n          items {\n            text\n            bold\n            italic\n            href\n          }\n        }\n        notices {\n          id\n          title\n          level\n          status\n          guideSlug\n          body {\n            runs {\n              text\n              bold\n              italic\n              href\n            }\n          }\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query GuideDetails($slug: String!) {\n      guide(slug: $slug) {\n        title\n        region\n        difficulty\n        lengthKm\n        body {\n          type\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n          items {\n            text\n            bold\n            italic\n            href\n          }\n        }\n        notices {\n          id\n          title\n          level\n          status\n          guideSlug\n          body {\n            runs {\n              text\n              bold\n              italic\n              href\n            }\n          }\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query GuidesPage($preview: Boolean!) {\n      guides {\n        id\n        slug\n        title\n        region\n        difficulty\n        lengthKm\n        excerpt\n      }\n      notices(preview: $preview) {\n        id\n        title\n        level\n        status\n        guideSlug\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query GuidesPage($preview: Boolean!) {\n      guides {\n        id\n        slug\n        title\n        region\n        difficulty\n        lengthKm\n        excerpt\n      }\n      notices(preview: $preview) {\n        id\n        title\n        level\n        status\n        guideSlug\n        body {\n          runs {\n            text\n            bold\n            italic\n            href\n          }\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query GuidesForNewTour {\n      guides {\n        id\n        title\n        region\n        lengthKm\n        published\n      }\n    }\n  ",
): (typeof documents)["\n    query GuidesForNewTour {\n      guides {\n        id\n        title\n        region\n        lengthKm\n        published\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    mutation CreateTour($tour: CreateTourInput!) {\n      createTour(tour: $tour) {\n        id\n      }\n    }\n  ",
): (typeof documents)["\n    mutation CreateTour($tour: CreateTourInput!) {\n      createTour(tour: $tour) {\n        id\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query MinaTurer {\n      tours(limit: 200) {\n        id\n        title\n        user {\n          id\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query MinaTurer {\n      tours(limit: 200) {\n        id\n        title\n        user {\n          id\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query TourDetails($id: ID!) {\n      tour(id: $id) {\n        title\n        distanceM\n        notes\n        logs {\n          recordedAt\n          elevationM\n          heartRate\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query TourDetails($id: ID!) {\n      tour(id: $id) {\n        title\n        distanceM\n        notes\n        logs {\n          recordedAt\n          elevationM\n          heartRate\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "\n    query Turer {\n      tours(limit: 50) {\n        id\n        title\n        distanceM\n        user {\n          displayName\n        }\n        guide {\n          title\n        }\n        photos {\n          id\n        }\n      }\n    }\n  ",
): (typeof documents)["\n    query Turer {\n      tours(limit: 50) {\n        id\n        title\n        distanceM\n        user {\n          displayName\n        }\n        guide {\n          title\n        }\n        photos {\n          id\n        }\n      }\n    }\n  "];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> =
  TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
