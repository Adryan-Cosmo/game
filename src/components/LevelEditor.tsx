import React, { useState } from 'react';
import type { Grid, CellType, Item, LevelConfig } from '../engine/types';

interface LevelEditorProps {
    onSave: (config: LevelConfig) => void;
    onClose: () => void;
}

export const LevelEditor: React.FC<LevelEditorProps> = ({ onSave, onClose }) => {
    const [width, setWidth] = useState(8);
    const [height, setHeight] = useState(8);
    const [grid, setGrid] = useState<Grid>(() => {
        return Array(8).fill(null).map((_, y) =>
            Array(8).fill(null).map((_, x) => ({ x, y, type: 'floor' }))
        );
    });
    const [selectedTool, setSelectedTool] = useState<CellType | 'gear' | 'battery' | 'enemy' | 'eraser'>('wall');
    const [levelName, setLevelName] = useState('My Custom Level');

    const handleResize = () => {
        const newGrid = Array(height).fill(null).map((_, y) =>
            Array(width).fill(null).map((_, x) => {
                if (y < grid.length && x < grid[0].length) return grid[y][x];
                return { x, y, type: 'floor' as CellType };
            })
        );
        setGrid(newGrid);
    };

    const handleCellClick = (x: number, y: number) => {
        const newGrid = [...grid];
        const cell = { ...newGrid[y][x] };

        if (selectedTool === 'eraser') {
            cell.type = 'floor';
            cell.item = undefined;
            // Remove mechanics/enemies if any (simple clear)
        } else if (selectedTool === 'gear' || selectedTool === 'battery') {
            cell.item = { id: `item-${Date.now()}`, type: selectedTool };
        } else if (selectedTool === 'enemy') {
            // We can't store enemy directly in cell with current type structure easily without modifying grid
            // But for editor visualization we might need a way.
            // For now, let's just mark it or handle it separately.
            // Let's assume we just place it and it's stored in a separate list in the config.
            // To visualize, we might need a temporary marker.
        } else {
            cell.type = selectedTool as CellType;
        }

        newGrid[y][x] = cell;
        setGrid(newGrid);
    };

    const handleExport = () => {
        const layout = grid.map(row => row.map(cell => {
            switch (cell.type) {
                case 'wall': return '#';
                case 'start': return 'S';
                case 'end': return 'E';
                case 'teleporter': return 'T';
                case 'door': return 'D';
                case 'button': return 'B';
                default: return '.';
            }
        }).join(''));

        const items: { x: number; y: number; item: Item }[] = [];
        grid.forEach(row => row.forEach(cell => {
            if (cell.item) items.push({ x: cell.x, y: cell.y, item: cell.item });
        }));

        const config: LevelConfig = {
            id: `custom-${Date.now()}`,
            name: levelName,
            width,
            height,
            layout,
            items,
            objectives: [{ type: 'reach_goal', description: 'Chegue ao final' }]
        };

        const json = JSON.stringify(config, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${levelName.replace(/\s+/g, '_')}.json`;
        a.click();

        onSave(config);
    };

    return (
        <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col p-4 overflow-auto">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-white">Level Editor</h2>
                <div className="space-x-2">
                    <button onClick={handleExport} className="bg-green-600 px-4 py-2 rounded hover:bg-green-700">Export JSON</button>
                    <button onClick={onClose} className="bg-red-600 px-4 py-2 rounded hover:bg-red-700">Close</button>
                </div>
            </div>

            <div className="flex gap-4 mb-4">
                <div className="flex flex-col gap-2">
                    <label>Width: <input type="number" value={width} onChange={e => setWidth(Number(e.target.value))} className="bg-gray-800 p-1 rounded w-16" /></label>
                    <label>Height: <input type="number" value={height} onChange={e => setHeight(Number(e.target.value))} className="bg-gray-800 p-1 rounded w-16" /></label>
                    <button onClick={handleResize} className="bg-blue-600 px-2 py-1 rounded">Resize Grid</button>

                    <input
                        type="text"
                        value={levelName}
                        onChange={e => setLevelName(e.target.value)}
                        className="bg-gray-800 p-2 rounded mt-4"
                        placeholder="Level Name"
                    />
                </div>

                <div className="flex flex-wrap gap-2 bg-gray-800 p-2 rounded">
                    {['wall', 'floor', 'start', 'end', 'teleporter', 'door', 'button'].map(tool => (
                        <button
                            key={tool}
                            onClick={() => setSelectedTool(tool as any)}
                            className={`px-3 py-1 rounded capitalize ${selectedTool === tool ? 'bg-blue-500' : 'bg-gray-700'}`}
                        >
                            {tool}
                        </button>
                    ))}
                    <div className="w-full h-px bg-gray-600 my-1"></div>
                    {['gear', 'battery'].map(tool => (
                        <button
                            key={tool}
                            onClick={() => setSelectedTool(tool as any)}
                            className={`px-3 py-1 rounded capitalize ${selectedTool === tool ? 'bg-yellow-500 text-black' : 'bg-gray-700'}`}
                        >
                            {tool}
                        </button>
                    ))}
                    <button
                        onClick={() => setSelectedTool('eraser')}
                        className={`px-3 py-1 rounded capitalize ${selectedTool === 'eraser' ? 'bg-red-500' : 'bg-gray-700'}`}
                    >
                        Eraser
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto flex justify-center bg-gray-950 p-4 rounded border border-gray-800">
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${width}, 40px)`,
                        gap: '1px',
                        backgroundColor: '#374151'
                    }}
                >
                    {grid.map((row, y) => row.map((cell, x) => (
                        <div
                            key={`${x}-${y}`}
                            onClick={() => handleCellClick(x, y)}
                            className="w-10 h-10 cursor-pointer flex items-center justify-center text-xs relative hover:opacity-80"
                            style={{
                                backgroundColor: cell.type === 'wall' ? '#4B5563' :
                                    cell.type === 'floor' ? '#1F2937' :
                                        cell.type === 'start' ? '#10B981' :
                                            cell.type === 'end' ? '#F59E0B' :
                                                cell.type === 'teleporter' ? '#8B5CF6' :
                                                    cell.type === 'door' ? '#EF4444' :
                                                        cell.type === 'button' ? '#B91C1C' : '#1F2937'
                            }}
                        >
                            {cell.type === 'start' && 'S'}
                            {cell.type === 'end' && 'E'}
                            {cell.type === 'teleporter' && 'T'}
                            {cell.type === 'door' && 'D'}
                            {cell.type === 'button' && 'B'}
                            {cell.item && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    {cell.item.type === 'gear' ? '⚙️' : '🔋'}
                                </div>
                            )}
                        </div>
                    )))}
                </div>
            </div>
        </div>
    );
};
