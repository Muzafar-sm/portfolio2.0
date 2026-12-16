'use client';

import { useEffect, useRef } from 'react';
import { animateArchitecture } from '@/components/architecture';
import { ARCHITECTURE_TITLE } from '@/lib/site-copy';

interface Props {
    steps: string[];
    title?: string;
}

const ArchitectureDiagram = ({ steps, title = ARCHITECTURE_TITLE }: Props) => {
    const flowRef = useRef<HTMLDivElement>(null);
    useEffect(() => (flowRef.current ? animateArchitecture(flowRef.current) : undefined), []);

    if (!steps.length) return null;

    return (
        <div>
            <p className="arch-title">{title}</p>
            <div className="arch" ref={flowRef} role="img" aria-label={steps.join(' to ')}>
                {steps.map((step, index) => (
                    <div key={step} className="contents">
                        <div className="arch-box">{step}</div>
                        {index < steps.length - 1 && (
                            <div className="arch-link" aria-hidden>
                                <span className="arch-dot" />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ArchitectureDiagram;
