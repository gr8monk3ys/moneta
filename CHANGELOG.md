# Changelog

## [1.4.1](https://github.com/gr8monk3ys/moneta/compare/v1.4.0...v1.4.1) (2026-12-29)


### Bug Fixes

* **mobile:** take the patched minimatch 11.0.10 ([#154](https://github.com/gr8monk3ys/moneta/issues/154)) ([600eac7](https://github.com/gr8monk3ys/moneta/commit/600eac7ef5cffc2c6da79c702a076e996e7d7c89))

## [1.4.0](https://github.com/gr8monk3ys/moneta/compare/v1.3.0...v1.4.0) (2026-12-11)


### Features

* **marketing:** show the narrated Moneta demo under the hero ([#148](https://github.com/gr8monk3ys/moneta/issues/148)) ([8ce29f2](https://github.com/gr8monk3ys/moneta/commit/8ce29f2d9deba1199d01f8651a4de1a034ba21ea))
* **seo:** AI-crawler robots, llms.txt, JSON-LD graph and legal canonicals ([#146](https://github.com/gr8monk3ys/moneta/issues/146)) ([72c8f0e](https://github.com/gr8monk3ys/moneta/commit/72c8f0e76f56a28d8e3cfc092f61ae5abf590b0f))


### Bug Fixes

* **contact:** show Gmail, not the private Proton address, on Moneta's legal pages ([24fd4e2](https://github.com/gr8monk3ys/moneta/commit/24fd4e2b94cb4e2bccf9767ea302cf8a696348c1))

## [1.3.0](https://github.com/gr8monk3ys/moneta/compare/v1.2.0...v1.3.0) (2026-12-08)


### Features

* **mobile:** upgrade to Expo SDK 58 to clear the tar advisories ([#139](https://github.com/gr8monk3ys/moneta/issues/139)) ([0f6211d](https://github.com/gr8monk3ys/moneta/commit/0f6211dde19b1a86f78bae5235001a990e29f809))


### Bug Fixes

* **deps:** clear the critical cross-spawn and high minimatch advisories ([#136](https://github.com/gr8monk3ys/moneta/issues/136)) ([5a5424a](https://github.com/gr8monk3ys/moneta/commit/5a5424acfd0a41aa9d65b74df1a908f8f3322629))

## [1.2.0](https://github.com/gr8monk3ys/moneta/compare/v1.1.1...v1.2.0) (2026-11-30)


### Features

* add Sentry error monitoring to the API ([#126](https://github.com/gr8monk3ys/moneta/issues/126)) ([db13219](https://github.com/gr8monk3ys/moneta/commit/db13219385f8a33605113f4d329ada1b29135160))


### Bug Fixes

* **api:** trust exactly one proxy hop for rate limiting ([#122](https://github.com/gr8monk3ys/moneta/issues/122)) ([4680e74](https://github.com/gr8monk3ys/moneta/commit/4680e74ee2de88df56d7de04a4951be3a89a1d7a))
* **db:** name sslmode=verify-full for pg instead of require ([3111d66](https://github.com/gr8monk3ys/moneta/commit/3111d66b163dcccafe2e49338f33ff1bed4a5c40))
* **db:** pin sslmode=verify-full for the pg pools ([#124](https://github.com/gr8monk3ys/moneta/issues/124)) ([3111d66](https://github.com/gr8monk3ys/moneta/commit/3111d66b163dcccafe2e49338f33ff1bed4a5c40))
* scrub encoded secrets next to malformed escapes in Sentry events ([#127](https://github.com/gr8monk3ys/moneta/issues/127)) ([b0d5aa2](https://github.com/gr8monk3ys/moneta/commit/b0d5aa2eadc4e0c957ead2356671c0065e48aa8d))
* scrub encoded secrets next to malformed escapes; cut after scrubbing ([b0d5aa2](https://github.com/gr8monk3ys/moneta/commit/b0d5aa2eadc4e0c957ead2356671c0065e48aa8d))

## [1.1.1](https://github.com/gr8monk3ys/moneta/compare/v1.1.0...v1.1.1) (2026-11-29)


### Bug Fixes

* **deps:** clear Dependabot alerts (vitest, glob, minimatch) ([#116](https://github.com/gr8monk3ys/moneta/issues/116)) ([ee11088](https://github.com/gr8monk3ys/moneta/commit/ee110888ae52b56991a38cc02d038d9e00c3b0ed))
* **deps:** clear Dependabot alerts for vitest/mocker, glob and minimatch ([ee11088](https://github.com/gr8monk3ys/moneta/commit/ee110888ae52b56991a38cc02d038d9e00c3b0ed))
* give Moneta a PNG share image, favicon.ico and apple-touch-icon ([#123](https://github.com/gr8monk3ys/moneta/issues/123)) ([2194c6e](https://github.com/gr8monk3ys/moneta/commit/2194c6e7f906fd644a9487407a8076bfcd064425))

## [1.1.0](https://github.com/gr8monk3ys/moneta/compare/v1.0.0...v1.1.0) (2026-11-09)


### Features

* add Pro streak repair endpoint ([#91](https://github.com/gr8monk3ys/moneta/issues/91)) ([bfadb61](https://github.com/gr8monk3ys/moneta/commit/bfadb61f7c45a6e8066c06f161ab48f9e18f4a3a))
* streak repair in the mobile app ([#101](https://github.com/gr8monk3ys/moneta/issues/101)) ([3c8fe10](https://github.com/gr8monk3ys/moneta/commit/3c8fe10dabbe0edead078a831cf16ab793425529))


### Bug Fixes

* **deps:** clear audit failures blocking CI (root and mobile) ([#109](https://github.com/gr8monk3ys/moneta/issues/109)) ([10be340](https://github.com/gr8monk3ys/moneta/commit/10be34090d6b354f0ba279673ba99b0437f08833))
* **deps:** clear audit failures on main (root and mobile lockfiles) ([10be340](https://github.com/gr8monk3ys/moneta/commit/10be34090d6b354f0ba279673ba99b0437f08833))
* **deps:** override metro to 0.83.8 to drop image-size in mobile ([#110](https://github.com/gr8monk3ys/moneta/issues/110)) ([c7bfd58](https://github.com/gr8monk3ys/moneta/commit/c7bfd585a478dcb350ddfa138dfde33a22c487e2))

## 1.0.0 (2026-10-13)


### Features

* **auth:** per-account throttling on login and password reset ([#38](https://github.com/gr8monk3ys/moneta/issues/38)) ([d7d7d95](https://github.com/gr8monk3ys/moneta/commit/d7d7d954dcba030abe52187987d1c4eb23624893))
* **backend:** add rich lesson formats and progression completion tracking ([4502af0](https://github.com/gr8monk3ys/moneta/commit/4502af08da0636ab5cd01eb78cc4429f6bf2ee49))
* launch readiness, marketing site, and content polish ([#10](https://github.com/gr8monk3ys/moneta/issues/10)) ([a0369e7](https://github.com/gr8monk3ys/moneta/commit/a0369e75319b72dc8bd02d008f89c846adf44679))
* **mobile:** implement Moneta brand identity in-app + store assets ([#51](https://github.com/gr8monk3ys/moneta/issues/51)) ([87e81fa](https://github.com/gr8monk3ys/moneta/commit/87e81fa0303faece6d6a5e694d5ef1b1e70b7c22))
* **mobile:** surface lesson completion state and progression actions ([b9bea69](https://github.com/gr8monk3ys/moneta/commit/b9bea692ac307b688c546ea98200a0c7364bef23))
* production deployment on Vercel with explicit launch postures ([#68](https://github.com/gr8monk3ys/moneta/issues/68)) ([4f61584](https://github.com/gr8monk3ys/moneta/commit/4f615847903728c4748b8e6034bd3849033cd693))
* **site:** publish the legal policies at /legal/* on the live site ([#71](https://github.com/gr8monk3ys/moneta/issues/71)) ([56cdcf9](https://github.com/gr8monk3ys/moneta/commit/56cdcf91a178c4b709b6485097e7b9288b17b999))


### Bug Fixes

* **ci:** correct alerts workflow yaml ([9b403f2](https://github.com/gr8monk3ys/moneta/commit/9b403f2eb4d75f30b3b1b945910ae66efcfca8cb))
* consolidated CI unbreak — org workflows, mobile coverage, all audit findings ([#67](https://github.com/gr8monk3ys/moneta/issues/67)) ([951112b](https://github.com/gr8monk3ys/moneta/commit/951112b30eb0d0ae081b2879ba88656964070766))
* **deps:** clear high/critical npm audit advisories blocking CI on main ([#97](https://github.com/gr8monk3ys/moneta/issues/97)) ([8aefa63](https://github.com/gr8monk3ys/moneta/commit/8aefa63878d7aa1d006e3ff3b7da7b2decfe5e5f))
* **deps:** clear the two high advisories blocking every merge in this repo ([#81](https://github.com/gr8monk3ys/moneta/issues/81)) ([d2714e9](https://github.com/gr8monk3ys/moneta/commit/d2714e96f2f21695b8b254547d673ae0742c44cb))
* document engine constants, scale numeric-grading tolerance ([#37](https://github.com/gr8monk3ys/moneta/issues/37)) ([a1cde03](https://github.com/gr8monk3ys/moneta/commit/a1cde03337962560519a9d697168356113d1d912))
* **mobile:** clear the audit backlog that keeps main red ([#85](https://github.com/gr8monk3ys/moneta/issues/85)) ([b7b1f8b](https://github.com/gr8monk3ys/moneta/commit/b7b1f8b2898041f683fde01a3993ab6fe9117a19))
* **ui:** never render a blank screen when mobile config is missing ([#73](https://github.com/gr8monk3ys/moneta/issues/73)) ([1e4b002](https://github.com/gr8monk3ys/moneta/commit/1e4b0021c17bff829ab395e04a04f66ed9a65f5c))
* **vercel:** skip tsc during platform builds ([#69](https://github.com/gr8monk3ys/moneta/issues/69)) ([d5ed0d2](https://github.com/gr8monk3ys/moneta/commit/d5ed0d216432402287ada24093e3782c7f83b604))
