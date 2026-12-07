import {readFileSync} from 'node:fs';
import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-12-03T15:00:00Z'));await page.goto('./#/day/2026-12-08');await expect(page.getByRole('heading',{name:'Worth making time for.'})).toBeVisible();});
test('daily sections, invited talks and Sydney-only navigation',async({page})=>{
 await page.getByRole('tab',{name:'Invited talks',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Main-conference invited talks.'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Scaling Experience in the Wild: Building the Industrial Learning Loop',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Why and How to Bridge the Growing Divide in the Two Cultures',exact:true})).toBeVisible();
 await expect(page.getByText('09:00–10:00',{exact:true}).first()).toBeVisible();
 await page.getByRole('link',{name:/Wed 9 Conference/}).click();await page.getByRole('tab',{name:'Invited talks',exact:true}).click();
 await expect(page.getByRole('button',{name:'To score or not to score',exact:true})).toBeVisible();
 await page.getByRole('tab',{name:'Posters',exact:true}).click();await expect(page.getByRole('heading',{name:'Your poster shortlist.'})).toBeVisible();
 await expect(page.locator('body')).not.toContainText('Atlanta');
});
test('combined search and filters recover from an empty result',async({page})=>{
 await page.getByRole('tab',{name:'Itinerary',exact:true}).click();
 await page.getByRole('textbox',{name:'Search events'}).fill('EpicWorldModel');
 await expect(page.locator('.event-list .event-card')).toHaveCount(1);
 await page.getByRole('button',{name:'Filters',exact:true}).click();
 await page.getByLabel('Presentation type',{exact:true}).selectOption('Poster');
 await page.getByLabel('Priority',{exact:true}).selectOption('Must see');
 await expect(page.locator('.event-list .event-card')).toHaveCount(1);
 await page.getByRole('button',{name:'3D & 4D',exact:true}).first().click();
 await expect(page.getByRole('heading',{name:'No matching events'})).toBeVisible();
 await page.getByRole('button',{name:'Clear filters, keep search',exact:true}).click();
 await expect(page.getByRole('textbox',{name:'Search events'})).toHaveValue('EpicWorldModel');
 await expect(page.locator('.event-list .event-card')).toHaveCount(1);
 await page.getByRole('button',{name:'Clear search',exact:true}).click();
 await expect(page.getByRole('tab',{name:'Itinerary',exact:true})).toHaveAttribute('aria-selected','true');
 await page.getByRole('button',{name:'3D & 4D',exact:true}).first().click();
 await page.getByLabel('Presentation type',{exact:true}).selectOption('Social');
 await page.getByRole('tab',{name:'Overview',exact:true}).click();
 await expect(page.getByText('No talks or sessions match your search and filters.',{exact:true})).toBeVisible();
 await expect(page.getByText('No curated posters match your search and filters.',{exact:true})).toBeVisible();
 await expect(page.getByText('No networking picks match your search and filters.',{exact:true})).toBeVisible();
 await expect(page.locator('.timeline')).toHaveCount(0);
 await page.getByRole('button',{name:'Reset filters',exact:true}).click();
 await expect(page.locator('.top-picks .event-card').first()).toBeVisible();
});
test('bookmarks survive a reload and surface competing oral sessions',async({page})=>{
 const titles=['Orals 1A Multimodal & Visual Reasoning','Orals 1B Interpretability & Analysis of Neural Networks'];
 for(const title of titles)await page.getByRole('button',{name:`Save ${title}`,exact:true}).first().click();
 await page.getByRole('link',{name:/My Schedule/}).click();
 await expect(page.getByText('1 overlapping pair in your schedule',{exact:true})).toBeVisible();
 await page.reload();await expect(page.locator('.event-list .event-card')).toHaveCount(2);
 await page.getByRole('button',{name:`Unsave ${titles[0]}`,exact:true}).first().click();
 await expect(page.locator('.event-list .event-card')).toHaveCount(1);await expect(page.getByText('1 overlapping pair in your schedule',{exact:true})).toHaveCount(0);
});
test('theme toggle uses a dissolve, persists, and respects reduced motion',async({page})=>{
 const initial=await page.locator('html').getAttribute('data-theme');
 await page.getByRole('button',{name:`Switch to ${initial==='light'?'dark':'light'} mode`}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme',initial==='light'?'dark':'light');
 const animation=await page.evaluate(()=>({duration:getComputedStyle(document.documentElement,'::view-transition-new(root)').animationDuration,snapshot:!!document.querySelector('.theme-snapshot'),native:typeof document.startViewTransition==='function'}));
 expect(animation.native?parseFloat(animation.duration)>0:animation.snapshot).toBe(true);
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme',initial==='light'?'dark':'light');
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:`Switch to ${initial} mode`}).click();await expect(page.locator('html')).toHaveAttribute('data-theme',initial!);
});
test('details are keyboard dismissible and layout stays within the viewport',async({page})=>{
 await expect(page.getByRole('img',{name:'CSProfKGD @ NeurIPS2026',exact:true})).toBeVisible();
 expect(await page.getByRole('img',{name:'CSProfKGD @ NeurIPS2026',exact:true}).evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth>0)).toBe(true);
 await page.locator('.top-picks .details-button').first().click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('link',{name:'Official listing',exact:true})).toHaveAttribute('href',/^https:\/\/neurips.cc\//);
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);expect(overflow).toBe(false);
 await page.getByRole('link',{name:'Today',exact:true}).click();await expect(page.getByText(/The conference runs December 6–12/)).toBeVisible();
});
test('program search finds author and title matches from real data',async({page})=>{
 await page.goto('./#/program');await page.getByRole('textbox',{name:'Search events'}).fill('EpicWorldModel');await expect(page.locator('.event-list .event-card')).toHaveCount(1);
 await page.getByRole('textbox',{name:'Search events'}).fill('Bowen Feng');await expect(page.locator('.event-list .event-card').first()).toContainText('EpicWorldModel');
});
test('branding is non-interactive and the daily guide remembers its selected day',async({page})=>{
 await page.getByRole('link',{name:/Wed 9 Conference/}).click();
 await page.getByRole('img',{name:'CSProfKGD @ NeurIPS2026',exact:true}).click();
 await expect(page).toHaveURL(/#\/day\/2026-12-09$/);
 await page.getByRole('link',{name:/My Schedule/}).click();await page.reload();
 await page.getByRole('img',{name:'CSProfKGD @ NeurIPS2026',exact:true}).click();await expect(page).toHaveURL(/#\/schedule$/);
 await page.getByRole('link',{name:'Daily guide',exact:true}).click();
 await expect(page).toHaveURL(/#\/day\/2026-12-09$/);await expect(page.getByRole('link',{name:/Wed 9 Conference/})).toHaveAttribute('aria-current','date');
});
test('mobile briefing expands without pushing the first itinerary entry below the screen',async({page})=>{
 const toggle=page.getByRole('button',{name:'Read full briefing',exact:true});
 if(!(await toggle.isVisible()))return;
 await expect(page.locator('#briefing-copy')).toBeHidden();
 const firstCard=await page.locator('.timeline .timeline-item').first().boundingBox();
 const viewport=page.viewportSize();
 if(viewport&&viewport.height>700)expect(firstCard!.y+120).toBeLessThan(viewport.height);
 await toggle.click();await expect(page.locator('#briefing-copy')).toBeVisible();
 await page.getByRole('button',{name:'Less briefing',exact:true}).click();await expect(page.locator('#briefing-copy')).toBeHidden();
});

test('daily search finds uncurated papers and authors across Sydney days',async({page})=>{
 await page.getByRole('link',{name:/Thu 10 Conference/}).click();
 const search=page.getByRole('textbox',{name:'Search events'});
 await search.fill('Cross-Model Circuit Discovery');
 await expect(page.locator('.event-list .event-card')).toHaveCount(1);
 await expect(page.locator('.event-list')).toContainText('Tuesday 8 December');
 await expect(page.locator('.event-list')).toContainText('Cross-Model Circuit Discovery');
 await search.fill('DERPANIS');
 await expect(page.locator('.event-list .event-card')).toHaveCount(2);
 for(const card of await page.locator('.event-list .event-card').all())await expect(card.locator('.people-line').last()).toContainText('Kosta Derpanis');
 await expect(page.locator('.event-list')).toContainText('Cross-Model Circuit Discovery');
 await expect(page.locator('.event-list')).toContainText('AVIS: Adaptive Test-Time Scaling');
 await expect(page.locator('.event-list')).not.toContainText('HalluciText');
 await page.locator('.event-list .details-button').first().click();
 await expect(page.getByRole('dialog')).toContainText('Kosta Derpanis');
 await page.keyboard.press('Escape');
 await search.fill('nothing-matches-this-query');
 await expect(page.getByRole('heading',{name:'No matching events'})).toBeVisible();
 await expect(page.getByText('Try a different title, author or keyword, or clear any active filters.',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Reset search',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Clear search',exact:true}).click();
 await expect(page).toHaveURL(/#\/day\/2026-12-10$/);
 await expect(page.getByRole('link',{name:/Thu 10 Conference/})).toHaveAttribute('aria-current','date');
 await expect(page.getByRole('tab',{name:'Overview',exact:true})).toBeVisible();
});

test('saved uncurated search papers appear in both daily itineraries after reload',async({page})=>{
 const editorial=JSON.parse(readFileSync(new URL('../data/editorial.json',import.meta.url),'utf8'));
 const curated=new Set(editorial.recommendations.map((r:{eventId:string})=>r.eventId));
 const events=JSON.parse(readFileSync(new URL('../data/conference.json',import.meta.url),'utf8')).events;
 const title=events.find((e:{id:string;type:string;date:string})=>e.type==='Poster'&&e.date==='2026-12-08'&&!curated.has(e.id)).title;
 const search=page.getByRole('textbox',{name:'Search events'});
 await search.fill(title);
 await page.getByRole('button',{name:`Save ${title}`,exact:true}).click();
 await page.getByRole('button',{name:'Clear search',exact:true}).click();
 await expect(page.locator('.timeline')).toContainText(title);
 await page.getByRole('tab',{name:'Itinerary',exact:true}).click();
 await expect(page.locator('.event-list')).toContainText(title);
 await page.reload();
 await expect(page.locator('.timeline')).toContainText(title);
 await page.getByRole('link',{name:/My Schedule/}).click();
 await expect(page.locator('.event-list')).toContainText(title);
 await page.getByRole('link',{name:'Daily guide',exact:true}).click();
 await page.getByRole('tab',{name:'Itinerary',exact:true}).click();
 await page.locator('.event-list').getByRole('button',{name:`Unsave ${title}`,exact:true}).click();
 await expect(page.locator('.event-list')).not.toContainText(title);
 await expect(page.locator('.event-list .event-card').first()).toBeVisible();
});

test('Cross-Model Circuit Discovery is a curated interpretability top pick',async({page})=>{
 const paper=page.locator('.top-picks .event-card').filter({hasText:'Cross-Model Circuit Discovery'});
 await expect(paper).toBeVisible();await expect(paper.locator('.priority')).toContainText('Must see');
 await page.getByRole('button',{name:'Interpretability',exact:true}).first().click();
 await expect(paper).toBeVisible();
 await page.getByRole('tab',{name:'Posters',exact:true}).click();
 await expect(page.locator('.poster-group').filter({hasText:'Cross-Model Circuit Discovery'})).toBeVisible();
});

test('the daily itinerary appears before curated top picks',async({page})=>{
 const itinerary=page.getByRole('heading',{name:'Your day at a glance.',exact:true});
 const picks=page.getByRole('heading',{name:'Worth making time for.',exact:true});
 const a=await itinerary.boundingBox(),b=await picks.boundingBox();
 expect(a!.y).toBeLessThan(b!.y);
});

test('generative modeling is available as a topic and intersects with search',async({page})=>{
 await page.getByRole('button',{name:'Generative modeling',exact:true}).first().click();
 await page.getByRole('textbox',{name:'Search events'}).fill('Disen-Forcing');
 await expect(page.locator('.event-list .event-card').first()).toContainText('Disen-Forcing');
});

test('Orals has a dedicated tab with sessions and individual papers',async({page})=>{
 await page.getByRole('tab',{name:'Orals',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Oral sessions & papers.',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'IDEA: Unwrapping Visual Black-box Models by Interaction Decomposition',exact:true})).toBeVisible();
 await page.locator('.oral-program > summary').click();
 await expect(page.getByRole('button',{name:'Orals 1B Interpretability & Analysis of Neural Networks',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'LoRAcles: Self-Supervised Weight-Space Interpretability at Scale',exact:true}).first()).toBeVisible();
 await expect(page.locator('.event-list .event-type').first()).toContainText('Oral');
});

test('poster discovery opens all matching papers for the selected day',async({page})=>{
 await page.getByRole('tab',{name:'Posters',exact:true}).click();
 await page.getByRole('button',{name:'All matching papers',exact:true}).click();
 await expect(page).toHaveURL(/#\/program$/);
 await expect(page.getByRole('combobox',{name:'Filter by day'})).toHaveValue('2026-12-08');
 await page.getByRole('button',{name:'Filters',exact:true}).click();
 await expect(page.getByLabel('Presentation type',{exact:true})).toHaveValue('Poster');
 await expect(page.getByLabel('Priority',{exact:true})).toHaveValue('');
});
