# The Official datekincaid.com Referral Program

Status: draft spec. Nothing here is live.

## The idea

Anyone can nominate a friend to date Kincaid. If Kincaid and that friend are still together six months later, the person who nominated them gets $500. The offer is real and legally binding.

The program is meant to fix two things:

1. **People who are interested but never apply.** Applying to a stranger's dating site means risking rejection under your own name. When a friend nominates you, the friend took that risk, and you can say "my friend did this" if it goes nowhere.
2. **Few people click the buttons.** Most visitors never click "Date?" or "Refer a hot friend". A $500 offer gives them a reason to.

The bounty only pays when it works, so it also pushes nominators to be realistic. A friend who knows your type and wants $500 will think about who you'd actually be attracted to. A friend doing a favor sends whoever is single.

## Measurement

Analytics numbers stay out of this public repo. The baseline lives in PostHog and in the working doc.

Applications go to Tally, not PostHog. Part of this feature: open both Tally forms with Tally's JavaScript popup API instead of `data-tally-open` attributes. Its submit callback lets us capture `application_submitted` and `nomination_submitted` in PostHog, and it can pass the `ref` code into the form as a hidden field.

### What success looks like

- Nominations per month (new, so anything above zero)
- Refer button click rate
- Shares per visitor
- Applications per visitor, from Tally

## How it works

### Entry points

The "Refer a hot friend" button changes to show the offer. The text is too long for the 9rem button, so it alternates between "Refer a hot friend" and "Get $500". Tapping it opens `/bounty` instead of sharing right away. Sharing moves to a button on that page.

`/bounty` is its own route so it can have its own link preview and be shared on its own. It contains:

- The headline: THE OFFICIAL DATEKINCAID.COM REFERRAL PROGRAM
- The rules in one short paragraph of plain English
- **Nominate a friend**: opens a Tally form, like the Date button does
- **Share the site**: the existing referral share
- The Official Rules, in full, below the fold. Long-form copy goes in `src/copy/bounty-rules.mdx`, like the other copy.

### The nomination form

A new Tally form, separate from the application. Fields:

- Your name, and how Kincaid should pay you (Venmo, Zelle, or PayPal handle). Required, because this is who gets the $500.
- Your phone or email, so the program can confirm the nomination and reach you if a payout is due.
- Their name.
- Their Instagram handle and/or phone number. At least one is required.
- How you know them, and why you think it'd work. Optional, but it gives Kincaid something real to say in the first message.
- "Do they know you're nominating them?" Yes / They will soon / No.
- A checkbox confirming they are 18 or older and that you've read the Official Rules.

Tally records a submission timestamp, which settles who nominated someone first.

### Contacting the nominee

The nominator is responsible for the nominee's consent. Most of the time the nominee will know, since the nominator had to hand over their contact info. Kincaid can message a nominee cold.

The first message always names the nominator. A message that says who sent it reads as a friend's setup. One that doesn't reads as a stranger who found your Instagram. For that reason the form has no anonymous option.

The answer to "Do they know?" decides the opener:

- **Yes / They will soon**: "Hey [name]! [Nominator] suggested I reach out to you :)"
- **No**: the same. Send the site link only if they ask how this happened.

Don't mention the bounty in the first message, or it becomes about money.

Channel: Instagram DM if there's a handle, text if there's only a number. One message. No reply means no follow-up.

### What the nominator is told

The confirmation screen and the rules set expectations:

- Kincaid reads every nomination.
- If he's interested, he'll message them within two weeks and mention that you sent him.
- If he isn't, nothing happens. He won't contact them, and you won't hear back. Silence means no.

Kincaid doesn't explain a "no" to anyone. The nominator gets no rejection, and neither does the nominee, who never heard about it.

## Open questions

### Do link shares count?

**Option A: nominations only.** Simple. Every claim comes with a name, contact info, and a timestamp.

**Option B: anyone whose ref link brought the person in.** Every share would be a shot at $500, which could raise shares. But ref codes live in `localStorage`, so the claim breaks when the applicant opens the link in a different browser, or in Instagram's in-app browser and then Safari. The referrer would also have to prove which code is theirs.

**Recommendation: A, plus one field on the Date application, "Did someone send you this?"** If an applicant names a person, that person can claim the bounty the same way a nominator can. This covers the case that matters, a friend showing the site to someone, without relying on tracking that breaks.

### The rest

- Payout within 30 days of confirming the six-month mark.
- Program runs 12 months from launch. Renew it by publishing new rules.

## Precedents

Several people have offered public dating bounties. I found no documented payout from any of them.

| Who                           | Offer                                                                                                                     | What happened                                                                                                                                                                                                                                                                                                                                                                                                                        |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ren Lu You, DateRen.com, 2015 | $10,000 if he dates someone you introduce for 6+ months                                                                   | The closest precedent. He chose 6 months so a nominator and nominee couldn't split the money for a fake relationship. ~2,000 submissions in 3 weeks, ~24 dates, a couple of second dates. ~1 in 50 messages hostile. ([ABC](https://abcnews.com/Lifestyle/find-man-girlfriend-hell-pay-10k/story?id=32206489), [Poets&Quants](https://poetsandquants.com/2015/07/30/harvard-mba-offers-10000-love-bounty-gets-thousands-of-offers/)) |
| Bella Dai, Singapore, 2025    | $2,000 for a committed relationship lasting 6+ months                                                                     | 5 referrals, 2 serious. She argued people don't ghost a friend's friend. ([ANN](https://asianews.network/singapore-woman-offers-2000-bounty-to-find-life-partner/))                                                                                                                                                                                                                                                                  |
| Eve Tilley-Coulson, LA, 2023  | $5,000 for an introduction to her future husband                                                                          | 556k views, 20–25 introductions, no dates reported. ([Fox](https://foxnews.com/media/lawyer-goes-viral-offering-5000-referral-fee-find-husband.amp))                                                                                                                                                                                                                                                                                 |
| Aella, 2025                   | $100,000 if she marries a man you recommend. First recommender wins; excludes men she'd already "meaningfully considered" | No payout after a year. Press coverage mocked it. ([Substack](https://aella.substack.com/p/ill-pay-you-100k-to-get-me-married))                                                                                                                                                                                                                                                                                                      |
| "tolicodes" on HN, 2021       | $100,000 for a life partner, vesting over 4 years                                                                         | Commenters pointed out he'd profit from breaking up mid-vesting. ([HN](https://news.ycombinator.com/item?id=29547588))                                                                                                                                                                                                                                                                                                               |

What this tells us:

- Expect a burst of attention and few dates. Ren You's yield was about 1 date per 80 submissions.
- The money gets attention. Smaller, six-month offers read as practical. Big marriage bounties read as stunts.
- Most of these people screened nominees through an opt-in step. Aella's nominees fill out her survey and name the referrer. Tawkify's paid scouts send the person a link to sign up themselves ([Tawkify](https://scouting.tawkify.com/)). This program contacts nominees cold, which is a deliberate difference. Naming the nominator in the first message is what makes that work.

### How others define success

Keeper, a matchmaker, charges men a bounty of roughly $50,000 on marriage ([Keeper](https://www.keeper.ai/posts/the-keeper-master-plan)). A client published part of his contract ([Chris James](https://acceptable.substack.com/p/solving-the-dating-problem-2)). It counts any one of these as success: legal marriage, a romantic relationship of 18+ months, living together for 12+ continuous months (separations under 90 days don't reset it), having a child together, or presenting themselves as married. Payment is due in 14 days. It says nothing about verification, so Keeper relies on clients reporting it themselves.

Hinge's "We Met" asks each person separately, a few days after they swap numbers, whether they met ([TechCrunch](https://techcrunch.com/2018/10/16/hinge-is-first-dating-app-to-actually-measure-real-world-success)). Asking both people separately is the best model for verifying success here.

## Legal

This is research from primary sources (statutes, cases, the Restatement), not advice from a New York lawyer. Overall: the offer is enforceable if the Official Rules are written plainly and seriously, even though the page around them is a joke. No regulatory regime applies, as long as no one pays anything, Kincaid messages each nominee by hand, and professional matchmakers can't claim the bounty.

### It's a real contract, if it reads as serious

A public reward offer is a unilateral contract. Anyone who does what it asks accepts it. _Leonard v. PepsiCo_ (S.D.N.Y. 1999) draws exactly this line, quoting _Carlill v. Carbolic Smoke Ball_, and also holds that "an obvious joke" creates no contract. In _Graves v. Northern N.Y. Pub. Co._ (1940), a $1,000 offer printed in a newspaper's joke column was unenforceable.

_Kolodziej v. Mason_ (11th Cir. 2014) lists what makes an offer read as serious. The offeror says it's serious. The terms are specific. The amount isn't hyperbole. There's a way to contact the offeror. In _Barnes v. Treece_ (Wash. App. 1976), the offeror said he was serious and that the money was in escrow, and the court enforced it.

So the jokes stay on `/bounty`, and the Official Rules on the same page get a plain tone, Kincaid's full name, a date, and a contact email. $500 is specific and believable.

### The referral is the referrer's entire job

Write the rules so that submitting a valid referral completes the referrer's side. The six-month relationship is a condition on Kincaid's duty to pay, not something the referrer has to make happen. A contract with that referrer then exists from the moment they submit.

This matters because New York may still follow _Petterson v. Pattberg_ (1928), which lets an offeror revoke a unilateral offer any time before performance is complete. I found no New York high-court case adopting Restatement (Second) §45, which protects people who have started performing. Making the referral the whole performance means the question never comes up.

Kincaid can end or change the program by updating the page (_Shuey v. United States_, 1875: revocation through the same channel as the offer works). Changes apply only to referrals submitted afterward.

### The condition can't be in Kincaid's sole control

Every New York contract carries an implied duty of good faith (_Dalton v. ETS_, 1995). Under the prevention doctrine, a party can't avoid paying by blocking the condition (_Kooleraire v. Board of Education_, 1971). Kincaid has no duty to date anyone. He can't delay calling it a relationship, misstate the start date, or hide the relationship to avoid paying. The rules say this outright.

### Marriage brokerage: low risk, but unsettled

New York still treats marriage brokerage contracts as void (_Duval v. Wellman_, 1891, reaffirmed in _State v. Leifer_, 1976). I found no case applying the rule to dating. The arguments against it applying here: the condition is a relationship, not a marriage; the referrer is a friend, not someone in the business; and New York regulates paid dating services in GBL §394-c instead of banning them. If a court did apply it, the referrer couldn't sue, but Kincaid could still pay.

Two consequences for the rules:

- **Nothing depends on engagement or marriage.** That drops the "early trigger" for getting engaged that Keeper's contract has.
- **Professional matchmakers can't claim.** GBL §394-c regulates "social referral services" that charge a fee. It doesn't cover Kincaid, who charges nobody, but a matchmaker collecting a success fee comes closer.

### What doesn't apply

| Rule                                                             | Why not                                                                                                                                                                                    |
| :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lottery (Penal Law §225.00), promotion registration (GBL §369-e) | Nobody pays anything. The outcome isn't chance. §369-e covers only prizes over $5,000 offered to promote a product. Don't call it a contest or sweepstakes.                                |
| Statute of frauds (GOL §5-701)                                   | Everything can happen within a year. A typed name on the page counts as a signature anyway (State Technology Law §304).                                                                    |
| 1099 reporting                                                   | Applies only to payments made in a trade or business. Even a business wouldn't have to report it, since the 2026 threshold is $2,000. The recipient owes income tax on the $500 (IRC §74). |
| SHIELD Act (GBL §899-aa/bb)                                      | Name, phone, and Instagram handle aren't "private information" under it. Don't collect SSNs, account numbers, or passwords.                                                                |
| TCPA                                                             | Covers autodialers and robocalls. One text typed by hand isn't covered. Never automate messages to nominees.                                                                               |
| CAN-SPAM                                                         | Covers only commercial messages.                                                                                                                                                           |

Two real limits:

- **Harassment law.** One polite message is fine. The risk starts with repeated contact after a no, so the rules promise one message.
- **Right of publicity (Civil Rights Law §50).** Don't post a nominee's or partner's name or photo, for example a "bounty paid!" announcement, without their written consent.

### Disputes

The offeror sets the terms of a reward. In _Chambers v. Ogle_ (Ark. 1915), the terms didn't say who won, and the court split the reward among several claimants. So the rules need a tiebreaker. The earliest valid referral wins. If the record is unclear, the nominee's account of who introduced them decides. Failing that, Kincaid decides in good faith.

A $500 claim goes to NYC small claims court, which takes claims up to $10,000. A clause choosing New York law and Kings County courts is presumptively valid (_Brooke Group v. JCH Syndicate_, 1996). Skip arbitration.

### Age

Referrers and nominees must be 18+. A minor can void a contract, but the adult can't.

## Draft Official Rules

Placeholders are in brackets. The plain tone is deliberate. The jokes go everywhere else on the page.

> **The Official datekincaid.com Referral Program: Official Rules**
>
> This is a real, legally binding offer from me, Kincaid O'Neil, of Brooklyn, New York. I mean it. Questions go to [contact email].
>
> **1. The offer.** If you refer someone to me and we end up in a Qualifying Relationship, I will pay you $500. I pay once per relationship. I never pay the person you referred.
>
> **2. How to refer.** Submit the nomination form at datekincaid.com/bounty between [start date] and [end date]. You also count as the referrer if someone applies through the Date form and names you as the person who sent them the site. Submitting a complete referral is all you have to do. Nothing that happens after that is your responsibility.
>
> **3. Qualifying Relationship.** You earn the bounty when all of the following are true:
>
> - The person you referred and I have both agreed we are in an exclusive romantic relationship. Day 1 is the day we both agreed to that. If we never named a day, Day 1 is the first day either of us called the other a partner, boyfriend, or girlfriend.
> - We have stayed together, without breaking up, for 183 consecutive days starting on Day 1. If we break up and get back together, the count starts over.
> - Day 1 is within 12 months after your referral.
>
> I'll email you within 14 days of Day 1 to tell you the date. I won't delay, hide, or end a relationship to avoid paying you. If it's unclear whether we qualify, I'll resolve the doubt in your favor.
>
> **4. Who gets paid.** The first valid referral of a person wins, by the time I received it. If the record doesn't settle it, the account of the person you referred decides. If that doesn't settle it either, I'll decide in good faith, and my decision is final. I don't split the bounty. A referral doesn't count if I had already met, dated, or been introduced to the person before you referred them.
>
> **5. Eligibility.** You and the person you refer must both be 18 or older. You can't refer yourself, and the person referred can't claim the bounty. Professional matchmakers, dating services, and anyone who introduces people for money as a business can't claim it.
>
> **6. No purchase.** No one pays anything, ever. This isn't a contest, lottery, or sweepstakes.
>
> **7. Contacting the person you refer.** Only refer someone who'd be glad to hear from me. If I'm interested, I'll message them once and tell them you referred me. If they don't reply, or they say no, I won't contact them again. I'll delete their information within [90] days if nothing comes of it. I'll never sell or share it.
>
> **8. Payment.** I'll pay within 30 days after day 183, by Venmo, Zelle, or PayPal to the account you gave me. You must claim by [outer date]. You're responsible for any taxes on it.
>
> **9. No marriage strings.** The bounty is a thank-you for an introduction. It never depends on an engagement or a marriage. No one is paid to persuade anyone to date me.
>
> **10. Changes.** I can end or change this program at any time by updating this page. A change applies only to referrals submitted after I post it. Referrals submitted earlier keep the terms that were in effect when they were submitted.
>
> **11. Law.** New York law governs these rules. Disputes go to the courts of Kings County, New York, including small claims court.
>
> Kincaid O'Neil, [date]

## Rejected ideas

- **Paying the partner.** The bounty goes to the referrer and nobody else.
- **A royalty per month of dating.** Funny, and it would give the referrer a running stake in the relationship. No.
- **Telling the nominee they were nominated before Kincaid decides.** It creates a rejection the program is meant to avoid.
