<script lang="ts">
  import { socials } from '#lib/content/site.ts'
  import Icon from '../ui/Icon.svelte'
  import SectionTitle from '../ui/SectionTitle.svelte'

  const linkedIn = socials.find(({ label }) => label === 'LinkedIn')
</script>

<section class="career chapter" id="experience" tabindex="-1" aria-labelledby="career-title">
  <div class="chapter-inner">
    <div class="chapter-heading">
      <SectionTitle id="career-title">Experience</SectionTitle>
      <a class="all-work" href={linkedIn?.url} target="_blank" rel="noopener noreferrer">{linkedIn?.label} <Icon name="external" /></a>
    </div>
    <div class="career-body">
      <div class="roles">
        <details name="roles" open>
          <summary><span>Rio Tinto</span><span class="period">2025</span></summary>
          <div class="role-detail">
            <h3>Data &amp; Software Engineer</h3>
            <p>I built a platform that searches over five million documents in under a second. It reads scanned pages with OCR and uses AI to generate summaries.</p>
          </div>
        </details>
        <details name="roles">
          <summary><span>VitaPulse</span><span class="period">2024</span></summary>
          <div class="role-detail">
            <h3>Co-founder &amp; Software Engineer</h3>
            <p>I built a Wear OS app that analyzes pulse signals directly on a watch. Its companion app shows live readings and gives the wearer time to cancel an emergency alert.</p>
          </div>
        </details>
        <details name="roles">
          <summary><span>Tempbid</span><span class="period">2023</span></summary>
          <div class="role-detail">
            <h3>Lead Software Engineer</h3>
            <p>I led the team that launched a staffing marketplace for dental clinics. We shipped the web, iOS and Android apps within a year and used WebSockets to keep shift bids in sync.</p>
          </div>
        </details>
        <details name="roles">
          <summary><span>UBC Biosensing Lab</span><span class="period">2021</span></summary>
          <div class="role-detail">
            <h3>Software Engineer</h3>
            <p>I built SpectrumX to record signals from multiple biosensors at once. Working with researchers at Cambridge, I connected those live signals to their ICM+ monitoring software.</p>
          </div>
        </details>
      </div>
      <div class="helix" aria-hidden="true"></div>
    </div>
    <div class="career-links">
      <a class="pill write" href="#contact">Get in touch <Icon name="external" /></a>
      <a class="scroll-hint" href="#services">Services<span class="scroll-icon"><Icon name="arrow" /></span></a>
    </div>
  </div>
</section>
