import Navbar from '@/app/components/Navbar';
import Hero from '@/app/components/Hero';
import Histoire from '@/app/components/Histoire';
import LatestNews from '@/app/components/LatestNews';
import Apropos from '@/app/components/Apropos';
import Feedback from '@/app/components/Feedback';
import Footer from '@/app/components/Footer';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <LatestNews />
        <Histoire />
        <Apropos />
        <Feedback />
      </main>
      <Footer />
    </>
  );
}
