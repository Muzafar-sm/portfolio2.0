'use client';

import { ReactLenis } from 'lenis/react';
import { ReactNode } from 'react';
import ClickSpark from '@/app/_components/ClickSpark';
import Footer from '@/components/Footer';
import ScrollProgressIndicator from '@/components/ScrollProgressIndicator';
import ThreeParticles from '@/components/ThreeParticles';
import Navbar from '@/components/Navbar';
import CustomCursor from '@/components/CustomCursor';
import Preloader from '@/components/Preloader';
import StickyEmail from '@/app/_components/StickyEmail';
import AudioPlayer from '@/components/AudioPlayer';

interface Props {
    children: ReactNode;
}

const ClientProviders = ({ children }: Props) => {
    return (
        <ClickSpark
            sparkColor="#fff"
            sparkSize={10}
            sparkRadius={15}
            sparkCount={8}
            duration={400}
        >
            <ReactLenis
                root
                options={{
                    lerp: 0.1,
                    duration: 1.4,
                }}
            >
                <Navbar />
                <main>{children}</main>
                <Footer />
                <AudioPlayer />
                <CustomCursor />
                <Preloader />
                <ScrollProgressIndicator />
                <ThreeParticles />
                <StickyEmail />
            </ReactLenis>
        </ClickSpark>
    );
};

export default ClientProviders;
