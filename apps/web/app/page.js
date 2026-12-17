import Image from 'next/image';
import { labMessage } from 'shared';
export default function Home() {
  return (
    <main>
      <h1>bfy-lab-mono · web</h1>
      <p id="version">web v1</p>
      <p id="shared">{labMessage()}</p>
      <p>Build time: {new Date().toISOString()}</p>
      <Image src="/lab.png" alt="lab" width={200} height={200} />
      <ul>
        <li><a href="/isr">ISR page (revalidate 30 s)</a></li>
        <li><a href="/protected">Middleware-protected page</a></li>
        <li><a href="/old-path">Redirect from buildfy.json</a></li>
        <li><a href="/api-proxy/health">Rewrite to the API app</a></li>
      </ul>
    </main>
  );
}
