import type {AdConfig} from '@/types';
import {createContext, useContext} from 'react';

type ToolWorkbenchContextValue = {
    ads: AdConfig;
    showTopAd: boolean;
};

const ToolWorkbenchContext = createContext<ToolWorkbenchContextValue | null>(null);

export const ToolWorkbenchProvider = ToolWorkbenchContext.Provider;

export function useOptionalToolWorkbench(): ToolWorkbenchContextValue | null {
    return useContext(ToolWorkbenchContext);
}
