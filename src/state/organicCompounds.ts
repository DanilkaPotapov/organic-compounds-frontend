import {
  configureStore,
  createAsyncThunk,
  createSlice,
  isPending,
  isFulfilled,
  isRejected,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  Api,
  type OrganicCompoundResponseDto,
  type UserResponseDto,
  type PublishOrganicCompoundDto,
} from "../api/OrganicApi";
import {
  filterOrganicCompounds,
  getOrganicCompound,
  nextOrganicCompound,
} from "../data/organicCompounds";
import type { OrganicCompound } from "../types/organicCompound";

const api = new Api({ baseURL: "/", withCredentials: true, timeout: 12000 })
  .api;
function card(row: OrganicCompoundResponseDto): OrganicCompound {
  const media = (url: string | null) =>
    url ? "/s3" + new URL(url, location.origin).pathname : null;
  return {
    ...row,
    carbonCount: row.carbonCount ?? 0,
    hydrogenCount: row.hydrogenCount ?? 0,
    imageUrl: media(row.imageUrl),
    videoUrl: media(row.videoUrl),
    shortDescription: row.shortDescription ?? "",
    displayFormula: "",
    family: "",
  };
}
function offline(err: unknown) {
  return (
    axios.isAxiosError(err) &&
    (!err.response || [500, 502, 503, 504].includes(err.response.status))
  );
}
export const listOrganicCompounds = createAsyncThunk(
  "compounds/list",
  async ({ filter, guest }: { filter: string; guest: boolean }) => {
    if (import.meta.env.MODE === "pages") return { items: filterOrganicCompounds(filter), mock: true };
    try {
      const { data } = await api.organicCompoundsControllerList(
        filter ? { carbonCount: Number(filter) } : {},
      );
      return { items: data.map(card), mock: false };
    } catch (err) {
      if (!guest || !offline(err)) throw err;
      return { items: filterOrganicCompounds(filter), mock: true };
    }
  },
);
export const readOrganicFeed = createAsyncThunk(
  "compounds/feed",
  async ({
    id,
    next,
    guest,
  }: {
    id?: string;
    next?: boolean;
    guest: boolean;
  }) => {
    function localFeed() {
      const item = id && next ? nextOrganicCompound(Number(id)) : getOrganicCompound(id);
      if (!item) throw new Error("Соединение не найдено");
      return { item, mock: true };
    }
    if (import.meta.env.MODE === "pages") return localFeed();
    try {
      const response = id
        ? await api.organicCompoundsControllerFeedById(id, {
            next: next ? "true" : "false",
          })
        : await api.organicCompoundsControllerFeed("");
      return { item: card(response.data), mock: false };
    } catch (err) {
      if (!guest || !offline(err)) throw err;
      return localFeed();
    }
  },
);
export const readOrganicDraft = createAsyncThunk(
  "compounds/draft",
  async () => {
    try {
      return card((await api.organicCompoundsControllerDraft()).data);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) return null;
      throw err;
    }
  },
);
export const createOrganicDraft = createAsyncThunk(
  "compounds/create",
  async (files: { name: string; image: File; video: File }) => {
    await api.organicCompoundsControllerCreate(files);
    return card((await api.organicCompoundsControllerDraft()).data);
  },
);
export const publishOrganicCompound = createAsyncThunk(
  "compounds/publish",
  async ({ id, fields }: { id: number; fields: PublishOrganicCompoundDto }) =>
    card((await api.organicCompoundsControllerPublish(id, fields)).data),
);
export const removeOrganicCompound = createAsyncThunk(
  "compounds/remove",
  async (id: number) => {
    await api.organicCompoundsControllerRemove(id);
    return id;
  },
);
export const likeOrganicCompound = createAsyncThunk(
  "compounds/like",
  async ({ id, value }: { id: number; value: 0 | 1 }) =>
    card((await api.organicCompoundsControllerLike(id, { value })).data),
);

const initialState = {
  user: null as UserResponseDto | null,
  carbonFilter: "",
  items: [] as OrganicCompound[],
  feed: null as OrganicCompound | null,
  draft: null as OrganicCompound | null,
  draftReady: false,
  mock: false,
  pending: 0,
  error: "",
};
const slice = createSlice({
  name: "organic",
  initialState,
  reducers: {
    setChemist: (_state, action: PayloadAction<UserResponseDto | null>) => ({
      ...initialState,
      user: action.payload,
    }),
    setCarbonFilter: (s, a: PayloadAction<string>) => {
      s.carbonFilter = a.payload;
    },
    clearError: (s) => {
      s.error = "";
    },
  },
  extraReducers: (b) =>
    b
      .addCase(listOrganicCompounds.fulfilled, (s, a) => {
        s.items = a.payload.items;
        s.mock = a.payload.mock;
      })
      .addCase(readOrganicFeed.fulfilled, (s, a) => {
        s.feed = a.payload.item;
        s.mock = a.payload.mock;
      })
      .addCase(readOrganicFeed.pending, (s) => {
        s.feed = null;
      })
      .addCase(readOrganicDraft.pending, (s) => {
        s.draftReady = false;
      })
      .addCase(readOrganicDraft.fulfilled, (s, a) => {
        s.draft = a.payload;
        s.draftReady = true;
      })
      .addCase(createOrganicDraft.fulfilled, (s, a) => {
        s.draft = a.payload;
      })
      .addCase(likeOrganicCompound.fulfilled, (s, a) => {
        s.feed = a.payload;
      })
      .addCase(publishOrganicCompound.fulfilled, (s) => {
        s.draft = null;
      })
      .addCase(removeOrganicCompound.fulfilled, (s, a) => {
        if (s.draft?.id === a.payload) s.draft = null;
        s.items = s.items.filter((x) => x.id !== a.payload);
      })
      .addMatcher(isPending, (s) => {
        s.pending++;
        s.error = "";
      })
      .addMatcher(isFulfilled, (s) => {
        s.pending = Math.max(0, s.pending - 1);
      })
      .addMatcher(isRejected, (s, a) => {
        s.pending = Math.max(0, s.pending - 1);
        s.error =
          "Запрос не выполнен. " + (a.error.message ?? "Проверьте соединение.");
      }),
});
export const { setChemist, setCarbonFilter, clearError } = slice.actions;
export const store = configureStore({ reducer: slice.reducer });
export const useOrganicDispatch =
  useDispatch.withTypes<typeof store.dispatch>();
export const useOrganic =
  useSelector.withTypes<ReturnType<typeof store.getState>>();
