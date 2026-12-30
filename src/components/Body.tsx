

import React from 'react';

import ProfilePage from '../pages/ProfilePage';
import AwardAndCertificatePage from '../pages/AwardAndCertificatePage';
import ExperiancePage from '../pages/ExperiancePage';
import ProjectPage from '../pages/ProjectPage';

import FAQPage  from '../pages/activityPage';


const Body: React.FC = () => {
    return (

        <main className="main">
            <ProfilePage />
            <AwardAndCertificatePage />
            <ExperiancePage />
            <ProjectPage />
            <FAQPage />
        </main>

    )
}

export default Body;