import React, { useEffect, useState } from 'react';

interface TutorialStep {
    targetId: string;
    message: string;
    position: 'top' | 'bottom' | 'left' | 'right';
}

interface TutorialOverlayProps {
    steps: TutorialStep[];
    isActive: boolean;
    onComplete: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ steps, isActive, onComplete }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

    useEffect(() => {
        if (isActive && steps[currentStep]) {
            const target = document.getElementById(steps[currentStep].targetId);
            if (target) {
                setTargetRect(target.getBoundingClientRect());
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }, [isActive, currentStep, steps]);

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onComplete();
        }
    };

    if (!isActive || !targetRect) return null;

    const step = steps[currentStep];

    // Calculate tooltip position
    let tooltipStyle: React.CSSProperties = {};
    const gap = 16;

    switch (step.position) {
        case 'top':
            tooltipStyle = { top: targetRect.top - gap, left: targetRect.left + targetRect.width / 2, transform: 'translate(-50%, -100%)' };
            break;
        case 'bottom':
            tooltipStyle = { top: targetRect.bottom + gap, left: targetRect.left + targetRect.width / 2, transform: 'translate(-50%, 0)' };
            break;
        case 'left':
            tooltipStyle = { top: targetRect.top + targetRect.height / 2, left: targetRect.left - gap, transform: 'translate(-100%, -50%)' };
            break;
        case 'right':
            tooltipStyle = { top: targetRect.top + targetRect.height / 2, left: targetRect.right + gap, transform: 'translate(0, -50%)' };
            break;
    }

    return (
        <div className="fixed inset-0 z-50 pointer-events-none">
            {/* Dimmed Background with cutout */}
            <div className="absolute inset-0 bg-black/50" style={{
                clipPath: `polygon(
                0% 0%, 0% 100%, 
                ${targetRect.left}px 100%, 
                ${targetRect.left}px ${targetRect.top}px, 
                ${targetRect.right}px ${targetRect.top}px, 
                ${targetRect.right}px ${targetRect.bottom}px, 
                ${targetRect.left}px ${targetRect.bottom}px, 
                ${targetRect.left}px 100%, 
                100% 100%, 100% 0%
            )`}}></div>

            {/* Highlight Border */}
            <div
                className="absolute border-4 border-yellow-400 rounded transition-all duration-300 animate-pulse"
                style={{
                    top: targetRect.top - 4,
                    left: targetRect.left - 4,
                    width: targetRect.width + 8,
                    height: targetRect.height + 8
                }}
            />

            {/* Tooltip */}
            <div
                className="absolute bg-white text-gray-900 p-4 rounded shadow-xl max-w-xs pointer-events-auto flex flex-col gap-3"
                style={tooltipStyle}
            >
                <p className="font-bold text-lg">{step.message}</p>
                <div className="flex justify-end">
                    <button
                        onClick={handleNext}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-bold"
                    >
                        {currentStep === steps.length - 1 ? 'Entendi!' : 'Próximo'}
                    </button>
                </div>
            </div>
        </div>
    );
};
