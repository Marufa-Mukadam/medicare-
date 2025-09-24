import { configureStore, combineReducers } from "@reduxjs/toolkit";
import authReducer from "./slice";
import storage from "redux-persist/lib/storage";
import { persistStore, persistReducer } from "redux-persist";

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth"],
};

// combine reducers normally
const rootReducer = combineReducers({
  auth: authReducer,
});

// wrap the combined reducer with persistReducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// configure store with persisted reducer
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // important for redux-persist
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
