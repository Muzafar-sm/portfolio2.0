import { GENERAL_INFO } from '@/lib/data';
import React from 'react';

const StickyEmail = () => {
    return (
        <div className="max-xl:hidden fixed bottom-32 left-0 block">
            <a
                href={`mailto:${GENERAL_INFO.email}`}
                className="px-3 text-muted-foreground tracking-[1px] transition-all [writing-mode:vertical-rl] [text-orientation:mixed] hover:text-foreground"
            >
                {GENERAL_INFO.email}
            </a>
        </div>
    );
};

export default StickyEmail;
