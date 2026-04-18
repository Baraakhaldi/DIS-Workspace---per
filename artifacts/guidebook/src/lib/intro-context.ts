import { createContext, useContext } from "react";

export const IntroCtx = createContext(false);
export const useIntro = () => useContext(IntroCtx);
