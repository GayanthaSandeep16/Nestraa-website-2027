/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as adminAuth from "../adminAuth.js";
import type * as dashboard from "../dashboard.js";
import type * as enquiries from "../enquiries.js";
import type * as files from "../files.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_enquiryTypes from "../lib/enquiryTypes.js";
import type * as lib_pricing from "../lib/pricing.js";
import type * as lib_products from "../lib/products.js";
import type * as lib_url from "../lib/url.js";
import type * as lib_validators from "../lib/validators.js";
import type * as migrations from "../migrations.js";
import type * as products from "../products.js";
import type * as shop from "../shop.js";
import type * as site from "../site.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  adminAuth: typeof adminAuth;
  dashboard: typeof dashboard;
  enquiries: typeof enquiries;
  files: typeof files;
  "lib/auth": typeof lib_auth;
  "lib/enquiryTypes": typeof lib_enquiryTypes;
  "lib/pricing": typeof lib_pricing;
  "lib/products": typeof lib_products;
  "lib/url": typeof lib_url;
  "lib/validators": typeof lib_validators;
  migrations: typeof migrations;
  products: typeof products;
  shop: typeof shop;
  site: typeof site;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
