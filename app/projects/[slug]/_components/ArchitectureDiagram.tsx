interface Props {
    steps: string[];
    title?: string;
}

const ArchitectureDiagram = ({
    steps,
    title = 'Technical architecture',
}: Props) => {
    if (!steps.length) return null;

    return (
        <div>
            <p className="text-muted-foreground font-anton mb-4">{title}</p>
            <div
                className="flex flex-col md:flex-row md:flex-wrap md:items-center gap-3"
                role="img"
                aria-label={steps.join(' to ')}
            >
                {steps.map((step, index) => (
                    <div key={step} className="flex items-center gap-3">
                        <div className="border border-border bg-background-light px-4 py-3 text-sm md:text-base min-w-[140px]">
                            {step}
                        </div>
                        {index < steps.length - 1 && (
                            <span
                                className="text-muted-foreground md:inline hidden"
                                aria-hidden
                            >
                                →
                            </span>
                        )}
                        {index < steps.length - 1 && (
                            <span
                                className="text-muted-foreground md:hidden"
                                aria-hidden
                            >
                                ↓
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ArchitectureDiagram;
