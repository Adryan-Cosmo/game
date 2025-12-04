export interface Theme {
    id: string;
    name: string;
    colors: {
        background: string;
        gridBase: string;
        gridLine: string;
        wall: string;
        floor: string;
        start: string;
        end: string;
        obstacle: string;
    };
}

export const THEMES: Record<string, Theme> = {
    default: {
        id: 'default',
        name: 'Laboratório',
        colors: {
            background: '#111827', // gray-900
            gridBase: '#1F2937',   // gray-800
            gridLine: '#374151',   // gray-700
            wall: '#4B5563',       // gray-600
            floor: '#1F2937',      // gray-800
            start: '#10B981',      // green-500
            end: '#EF4444',        // red-500
            obstacle: '#F59E0B',   // amber-500
        }
    },
    ice: {
        id: 'ice',
        name: 'Gelo',
        colors: {
            background: '#0F172A', // slate-900
            gridBase: '#1E293B',   // slate-800
            gridLine: '#334155',   // slate-700
            wall: '#94A3B8',       // slate-400
            floor: '#334155',      // slate-700
            start: '#34D399',      // emerald-400
            end: '#F87171',        // red-400
            obstacle: '#60A5FA',   // blue-400
        }
    },
    desert: {
        id: 'desert',
        name: 'Deserto',
        colors: {
            background: '#292524', // stone-800
            gridBase: '#44403C',   // stone-700
            gridLine: '#57534E',   // stone-600
            wall: '#A8A29E',       // stone-400
            floor: '#78716C',      // stone-500
            start: '#84CC16',      // lime-500
            end: '#DC2626',        // red-600
            obstacle: '#D97706',   // amber-600
        }
    },
    factory: {
        id: 'factory',
        name: 'Fábrica',
        colors: {
            background: '#18181B', // zinc-900
            gridBase: '#27272A',   // zinc-800
            gridLine: '#3F3F46',   // zinc-700
            wall: '#71717A',       // zinc-500
            floor: '#27272A',      // zinc-800
            start: '#22C55E',      // green-500
            end: '#EF4444',        // red-500
            obstacle: '#EAB308',   // yellow-500
        }
    }
};

export const getTheme = (themeId?: string): Theme => {
    return THEMES[themeId || 'default'] || THEMES['default'];
};
