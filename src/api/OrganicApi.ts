/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface OrganicCompoundResponseDto {
  id: number;
  name: string;
  shortDescription: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  carbonCount: number | null;
  hydrogenCount: number | null;
  likeCount: number;
  isOwner: 0 | 1;
  isLiked: 0 | 1;
}

export interface CreatedOrganicCompoundDto {
  id: number;
}

export interface PublishOrganicCompoundDto {
  /**
   * @minLength 1
   * @maxLength 240
   * @example "Алкан с четырьмя атомами углерода"
   */
  shortDescription: string;
  /**
   * @min 1
   * @example 4
   */
  carbonCount: number;
  /**
   * @min 1
   * @example 10
   */
  hydrogenCount: number;
}

export interface LikeOrganicCompoundDto {
  /** @example 1 */
  value: 0 | 1;
}

export interface RegisterUserDto {
  /**
   * @maxLength 120
   * @example "Потапов Данил"
   */
  name: string;
  /**
   * @maxLength 160
   * @example "new@example.local"
   */
  email: string;
  /**
   * @minLength 6
   * @maxLength 72
   * @example "Potapov123!"
   */
  password: string;
}

export interface UserResponseDto {
  id: number;
  name: string;
  email: string;
  role: "user" | "moderator";
}

export interface LoginUserDto {
  /**
   * @maxLength 160
   * @example "potapov@example.local"
   */
  email: string;
  /**
   * @minLength 6
   * @maxLength 72
   * @example "Potapov123!"
   */
  password: string;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Органические соединения — ЛР4
 * @version 4.0
 * @contact
 *
 * Потапов Данил ИУ5-54Б. Выполните POST /api/users/auth: браузер сохранит HttpOnly cookie. В Postman используйте cookie sessionId. В JSON нет статуса и сообщений об ошибках.
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  api = {
    /**
     * No description
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerList
     * @summary Список опубликованных соединений с фильтром
     * @request GET:/api/organic_compounds
     */
    organicCompoundsControllerList: (
      query?: {
        /**
         * @min 1
         * @example 2
         */
        carbonCount?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<OrganicCompoundResponseDto[], void>({
        path: `/api/organic_compounds`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerCreate
     * @summary Далее — создать черновик
     * @request POST:/api/organic_compounds
     * @secure
     */
    organicCompoundsControllerCreate: (
      data: {
        /**
         * @minLength 1
         * @maxLength 120
         */
        name: string;
        /**
         * JPEG, PNG или WEBP до 20 МиБ
         * @format binary
         */
        image: File;
        /**
         * WEBM или MP4 до 20 МиБ
         * @format binary
         */
        video: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<CreatedOrganicCompoundDto, void>({
        path: `/api/organic_compounds`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * @description Без id — первая. /feed/{id}?next=true — следующая по кругу. Это варианты одного метода feed.
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerFeed
     * @summary Одна карточка ленты, по id или следующая
     * @request GET:/api/organic_compounds/feed
     */
    organicCompoundsControllerFeed: (
      id: string,
      query?: {
        next?: "true" | "false";
      },
      params: RequestParams = {},
    ) =>
      this.request<OrganicCompoundResponseDto, void>({
        path: `/api/organic_compounds/feed`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Без id — первая. /feed/{id}?next=true — следующая по кругу. Это варианты одного метода feed.
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerFeedById
     * @summary Одна карточка ленты, по id или следующая
     * @request GET:/api/organic_compounds/feed/{id}
     */
    organicCompoundsControllerFeedById: (
      id: string,
      query?: {
        next?: "true" | "false";
      },
      params: RequestParams = {},
    ) =>
      this.request<OrganicCompoundResponseDto, void>({
        path: `/api/organic_compounds/feed/${id}`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerDraft
     * @summary Черновик текущего пользователя без id
     * @request GET:/api/organic_compounds/draft
     * @secure
     */
    organicCompoundsControllerDraft: (params: RequestParams = {}) =>
      this.request<OrganicCompoundResponseDto, void>({
        path: `/api/organic_compounds/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerPublish
     * @summary Публикация своего черновика
     * @request PUT:/api/organic_compounds/{id}/publish
     * @secure
     */
    organicCompoundsControllerPublish: (
      id: number,
      data: PublishOrganicCompoundDto,
      params: RequestParams = {},
    ) =>
      this.request<OrganicCompoundResponseDto, void>({
        path: `/api/organic_compounds/${id}/publish`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerRemove
     * @summary Логическое удаление своей карточки
     * @request DELETE:/api/organic_compounds/{id}
     * @secure
     */
    organicCompoundsControllerRemove: (
      id: number,
      params: RequestParams = {},
    ) =>
      this.request<void, void>({
        path: `/api/organic_compounds/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags organic_compounds
     * @name OrganicCompoundsControllerLike
     * @summary Установить 1 или снять 0 лайк
     * @request POST:/api/organic_compounds/{id}/like
     * @secure
     */
    organicCompoundsControllerLike: (
      id: number,
      data: LikeOrganicCompoundDto,
      params: RequestParams = {},
    ) =>
      this.request<OrganicCompoundResponseDto, void>({
        path: `/api/organic_compounds/${id}/like`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UsersControllerRegister
     * @summary Регистрация
     * @request POST:/api/users/register
     */
    usersControllerRegister: (
      data: RegisterUserDto,
      params: RequestParams = {},
    ) =>
      this.request<UserResponseDto, void>({
        path: `/api/users/register`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UsersControllerAuthenticate
     * @summary Вход и создание сессии Redis
     * @request POST:/api/users/auth
     */
    usersControllerAuthenticate: (
      data: LoginUserDto,
      params: RequestParams = {},
    ) =>
      this.request<UserResponseDto, void>({
        path: `/api/users/auth`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UsersControllerLogout
     * @summary Выход и удаление сессии
     * @request POST:/api/users/logout
     * @secure
     */
    usersControllerLogout: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/api/users/logout`,
        method: "POST",
        secure: true,
        ...params,
      }),
  };
}
