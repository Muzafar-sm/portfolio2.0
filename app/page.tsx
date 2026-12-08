import AboutMe from './_components/AboutMe';
import Banner from './_components/Banner';
import Experiences from './_components/Experiences';
import Skills from './_components/Skills';
import ProjectList from './_components/ProjectList';
import OpenSource from './_components/OpenSource';
import Philosophy from './_components/Philosophy';

export default function Home() {
    return (
        <div className="page-">
            <Banner />
            <AboutMe />
            <Experiences />
            <Skills />
            <ProjectList />
            <OpenSource />
            <Philosophy />
        </div>
    );
}
