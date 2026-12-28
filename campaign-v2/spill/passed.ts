// What your staff say when you forward them an email. Every email has its own answer from each person who could be sent it.
import type {Mail} from './mails'
export type Aide_='mel'|'dan'|'kaz'|'dia'
type Says=Partial<Record<Aide_,string|string[]>>
const four=(mel:string,dan:string,kaz:string,dia:string):Says=>({mel,dan,kaz,dia})
/** By email. A name with no number covers every day that kind of email comes. */
export const passed:Record<string,Says>={
 mel1:{dan:'I wasn’t on this. I’m guessing I’m still not.',kaz:'I don’t think I was meant to get this one. Deleted.',dia:'Then I’ll hold your calls, except the ones you’re making.'},
 res1:four('I’ve seen it. Show it to the people with thin margins.','I haven’t seen this. I’m not seeing it now.','Are we one of the seats? Don’t tell me. Tell me.','I’ve filed it under “eye test”.'),
 whip:four('It’s item 4 we care about.','No phones? Then I’ll be outside the door with two.','No pastries?!','It’s in the diary. So is “eat beforehand”.'),
 kaz1:{mel:'Go to the birthday. Skip the running.',dan:'Can we get a photo with the starter’s gun? Pointing up.',dia:'Saturday’s locked in. Sneakers are under your desk.'},
 it:four('Delete the deleted ones. All of them. Please.','Six gigabytes. I don’t want to know what’s in there.','Ours has said that for years. It still works.','I’ve booked you ten minutes to press delete.'),
 con:four('I’ll ring the council myself. I now care about this overpass.','That’s the best thing in your inbox. I’d put it on radio.','He rings on Thursdays. We’re old friends.','I’ve put “overpass” in for Friday. Just the word.'),
 'overpass (5th email)':four('A noise? Right. I’m ringing the council again.','I’d like to hear that recording. I’ve never heard an overpass.','He played it to me down the phone. It’s more of a hum.','I’ll add him and his wife to the Christmas cards.'),
 'saw you on the television':four('If the overpass man knows, everyone knows.','Fixing an overpass in one afternoon is better than anything I’ve written.','He’s told the bowls club. The bowls club has told me.','Shall I put the overpass down for your first afternoon?'),
 con6:four('Somebody wrote something down? That’s progress.','“Overpass looked at.” I’d run that above the ballot.','I’m not crying. It’s the printer.','I’ll find you a day to go and see it.'),
 dia1:{mel:'Correspondence. Good. Now go and correspond.',dan:'If anyone asks for the diary, that’s the version they get.',kaz:'Lunch at your desk again? Eat a vegetable.'},
 lib1:four('Everyone’s asked for that. Look who won by one.','I could dine out on that table.','One vote! Imagine being the one.','I’ve noticed they’re never on a day that suits.'),
 mel:{dan:['I don’t want numbers. Numbers make me talk.','If I’m asked, I’ve never seen this.','Is that good? Don’t tell me.'],kaz:['I don’t think this one’s for us. Deleted.','We’re all barracking for you. I’ve read none of it.','I shut my eyes and pressed delete.'],dia:['I’ve found you a quiet half hour for calls.','Popped it in the diary as “correspondence”.','I’ve moved two things so you can ring more people.']},
 'nothing yet':{kaz:'All quiet here too, except for the road.',dia:'Enjoy it. I’ve booked you a normal lunch.'},
 'heads up – gallery sniffing around':{kaz:'Nobody’s rung us. Should I be offended?',dia:'I’ve put you down as “happy in the job” from two till three.'},
 'they have names now':{kaz:'I haven’t told a soul. Well, Mum.',dia:'I’ve taken the names out of the calendar. It’s all initials now.'},
 'cameras at the front':{kaz:'We can see the building on the telly. Which door are you?',dia:'I’ve moved your car to the loading dock.'},
 'it’s everywhere':{kaz:'It’s on in the office, the bakery and the chemist.',dia:'Everyone wants five minutes. Nobody will say what for.'},
 caf:four('Get two. It’s going to be a long one.','If the lasagne runs out, that’s how I’ll know it’s serious.','Lasagne! Bring me some.','I’ll get you a plate.'),
 sec:four('They’ve noticed. Use the stairs.','Whoever writes these would make a good reporter.','Carry your pass! You know what you’re like.','Your pass is in your top drawer. I checked.'),
 sec4:four('I’ll get the list back. Say nothing about the marker.','A list of names with some crossed out. That’s my nightmare, in dot points.','Are any of those glasses yours?','I went to look at the shoe. It isn’t yours.'),
 clip:four('I’ve seen it. Stop reading about yourself.','That’s before the evening news.','Mum cuts them out.','I’ve blocked out ten minutes for not reading these.'),
 it2:four('I’ve been down and got it. Please stop pressing print.','Which printer. WHICH PRINTER.','Version eleven! Is it really final?','I’ll walk past that printer with a large folder.'),
 kaz2:{mel:'“Is what true” is better than anything we’ve got.',dan:'Four seconds is a long time. I usually get two.',dia:'I can find you time to ring the pension ones back.'},
 dia4:{mel:'Who took two? I need names.',dan:'Keep them away from the windows. And the biscuits.',kaz:'What sort of biscuits? It matters.'},
 lead:four('Don’t answer that until I’m in the room.','No agenda means there’s an agenda.','That sounds like being sent to the principal.','You’re “at the dentist” until further notice.'),
 list:{dan:'I don’t want to know who’s on it. Is anyone on it twice?',kaz:'Did you promise us anything? A printer, for example.',dia:'I’m going to need a bigger table.'},
 kaz_a:{mel:'The electorate office is right, you know.',dan:'That one’s on me. I should have rung them first.',dia:'I’ve put “ring the electorate office” at the top of every day.'},
 dan_f:{kaz:'I only opened A. I’m not opening B.',dia:'The envelopes are on your desk. I haven’t peeked at the pencil.'},
 it6:four('Change it tomorrow. One thing at a time.','You can’t use “leader”? So they’ve heard as well.','Put it on a sticky note like the rest of us.','I’ve set a reminder for after the ballot.'),
 car:four('We’ll book the return once we know how you’re leaving.','Don’t let anyone photograph that booking.','One passenger? Take somebody with you.','I left the return open on purpose.'),
 res2:four('That’s a numbered copy. Print it, lock it up and delete this.','I haven’t seen this. If I had, I’d be sitting down.','That says not to forward it! Deleted.','I’ve shut the door, read nothing and filed it under “stationery”.'),
 mel_l:{dan:'I took that call. I said nothing, very quickly.',kaz:'What numbers? No. Don’t.',dia:'You were in a meeting when that happened. I’ve just booked it.'},
 // Letters, by their subject.
 Magpie:four('There’s no federal position on magpies, and there won’t be one this week.','A magpie that knows cars? I’d watch that.','That’s the one near the school. It got our postie.','I’ve routed your next school visit through the back gate.'),
 'My son has a question':four('Tell him no helicopter. Tell him twice.','“Leader denies helicopter.” Let’s not put it in writing.','I’ll send him a flag and a ruler. They love a ruler.','I’ve asked about the helicopter, in case. It’s a no.'),
 'RE: RE: FW: bins':four('Finally, a problem with a solution. Tell the council it’s Monday.','Bins beat budgets every time. That’s a real story.','I’ll ring the depot. I know which truck it is.','I’ve put my own bin out on the wrong day just reading it.'),
 'Thank you':four('Read that one again before every call today.','I won’t use it. Some of them you just keep.','That was our Thursday lady on the phone. I’ll go and tell her now.','I’ve saved it in the folder for bad days.'),
 'Internet (typed on my phone, on the roof)':four('Get them down first, then ring the phone company.','Please don’t let that be how we launch an internet policy.','I’m ringing them this minute. Off the roof!','I’ve booked the technician. Somewhere between eight and never.'),
 'invitation – Bowls Club 60th':four('Say yes. Sixty people who all vote.','You, in white, bowling badly. It’s a perfect photo.','Say yes or I can’t go back there. They do the raffle.','Bowls club’s in the diary. So is a practice bowl.'),
 'Your sign on my fence':four('Take the sign down. Leave the dog a copy.','Your face on a “For Sale” fence. Get it down before I see it online.','I’ll go round with a screwdriver. And a dog biscuit.','Somebody can be there on Friday. I’ve warned the dog.'),
 'Potholes (photographs attached)':four('Find out whose road it is, then make it theirs.','They gave it a birthday. I can’t compete with that.','I’ve been in that pothole. I left a hubcap in there.','I’ve put its birthday in the diary.'),
 'question about hospital wait':four('Eleven months is too long. I’ll ring the hospital’s office now.','No cameras on this one. Just get him a date.','I’ll ring her this morning and get his details. We’ll chase it.','I’ve kept ten minutes this afternoon so you can ring her yourself.'),
 Rent:four('Ring this one yourself. It’s what the whole thing’s about.','A nurse who can’t live near the hospital. Say that, and stop talking.','I’ll ring after six, when the bus gets in.','I’ve set aside a call after six. No frameworks.'),
 'the ducks':four('I have people to count. The ducks are on their own.','Focaccia ducks would lead every bulletin in the country.','I know who’s doing it. I’ll have a quiet word at the bakery.','I’ve moved your lakeside walk. They’ve got expectations.'),
 'School captains visiting Canberra':four('Ten minutes. They’ll ask better questions than the gallery.','Eleven questions? I’d prepare for those harder than for me.','That’s our school! Be nice to the small one. She’s ruthless.','I’ve found ten minutes and a room with a good chair to spin in.'),
 'I vote for the other lot':four('That’s the office doing its job. Tell them I said so.','Not a vote, but I’d take the quote.','I remember that visa. I’d do it again for the other lot.','I’ve put them down for a thank-you card. No logo.'),
 Goat:four('Don’t answer that in writing.','If the goat gets loose, we never had this email.','It’s been in our front yard. Lovely goat.','I’ve filed it under G. And under “legal”.'),
 'Small business':four('Go. Ask about the bills, and listen.','You in a fish and chip shop, saying nothing. That’s the ad.','Best chips in town. I’ll come with you and carry them.','Lunch there, after the school rush. I’ve blocked it out.'),
 Clapping:four('Four hours on a bus. Write back tonight.','Told off for clapping? We should be so lucky.','I’ll post them a proper visit pass, and an apology.','I’ll book their next visit, with seats at the front.'),
 'Lost cat (URGENT)':four('I’m not running two searches for missing supporters.','Answers to both sides? That cat could lead a party.','He’s on our noticeboard already. I’ve checked the shed.','I’ve asked everyone on your list to look under their cars.'),
 'Are you busy':four('Say you’re fine. Then go and be fine.','“In a particular voice.” I need to talk to the front desk.','That was me. I thought I was doing a normal voice.','I’ve put “eat something” in at one o’clock.'),
 'is it true':four('Don’t answer that. They’ll show the neighbour.','“I’m focused on my job.” Say it like you mean it.','I’ve had that same question eleven times since morning tea.','I’ve got you down as “focused” all afternoon.'),
 'saw you on the news walking quickly':four('Slow down. Winners stroll.','They’re right. Walk like you’ve got nowhere to be.','You did look quick. Is it the shoes?','I’ve added five minutes between things so you can stroll.'),
 'Please don’t':four('One person against. I’ve got a shelf of them too.','Tea towels are the only poll I trust.','I’ve seen that shelf. It’s a very long shelf.','I’ll check how long a tea towel takes to print.'),
 'Good on you':four('I’ll take it. Shame they don’t have a vote in the room.','Someone did something. That could be the whole speech.','They’re right about the bus, too. I’ll follow it up.','I’ve saved it for the end of the day.'),
 sweepstake:four('What are the odds? No. Don’t tell me.','Do not, under any circumstances, tell them anything.','We’ve got one here as well. I drew somebody I’ve never heard of.','I won’t ask who I’d have drawn.'),
 'WELL!!!':four('Three exclamation marks. That’s momentum.','They pulled over to listen. That’s the best review radio gets.','I remember that card. It was raining sideways.','I’ve put a coat on the back of your door.'),
 'before you go changing':four('Good advice. Don’t let the press office near it.','I haven’t changed a word. I’ve changed the order.','If you start talking slowly I’m coming up there.','I’ll ring a little bell if you do the hands.'),
 today:four('Keep that in your pocket when you walk in.','I’ve got nothing to add to that one.','I read it out here. Nobody said anything for a bit.','I’ve printed it and put it on top of your papers.'),
 'TV in the club':four('Fifty-fifty? The club’s count is as good as mine.','The sound’s off? That’s how I’d prefer it too.','Barry’s chart is very good. He’s used three colours.','If you win, you’re going to that club first. It’s booked.')
}
/** The overpass man, when he writes back. */
const overpass:Record<Aide_,string[]>={mel:['He’s written back? Tell him the council has my number now.','I’ve started dreaming about that overpass.'],dan:['He has better timing than anyone in this building.','I’d let him do the press conference.'],kaz:['He’ll be on the phone by Thursday to say he wrote back.','I’ve got a folder just for him. It’s a big folder.'],dia:['I’ve given the overpass its own colour in the diary.','He gets a standing appointment at this rate.']}
/** When somebody who wrote in has answered you. */
export const again:Record<Aide_,string[]>={
 mel:['You’ve got a pen pal. Now ring somebody with a vote.','Good. Leave it there, while you’re ahead.','They wrote back faster than half the party room.','That’s one happy person. We need a few more.','You’re good at this. Do it on the phone.','Lovely. Close the laptop.'],
 dan:['That’s a better ending than I’d have written.','See? Short answers. They work.','Don’t reply again. That was the perfect place to stop.','I’d quote that, if they’d let me.','They got the last word. They should.','That’s gone in the good pile.'],
 kaz:['Oh, they wrote back! I’ll ring and say hello.','I’ll add it to their file. It’s a nice file.','They’ll tell everyone at the shops, you know.','That’s made my morning. I’ll follow it up from here.','Leave the rest with us.','I read that one out. We all went “aww”.'],
 dia:['I’ve put a note in to check on them next month.','I’ll keep the thread together for you.','You’ve spent nine minutes on this. I’ve called it “community”.','I’ve added them to the card list.','That’s sweet. Your next thing started four minutes ago.','Filed under “people who write back”.']}
/** When it's something from inside the building, or from another of your staff. */
export const inside:Record<Aide_,string[]>={
 mel:['We share a wall. I heard about it already.','Fine by me. Next.','You don’t need to send me what the others say. They tell me.','Noted. Back to the board, please.','That’s sorted, then. Phone.','I’ll talk to them.','You’re avoiding a phone call, aren’t you?','Good. One less thing.'],
 dan:['Is this for them or for me?','I’m going to pretend that stayed in the family.','That’s funnier than anything I put out this week.','Fewer emails, please. Emails have a way of getting out.','Agreed. Nobody write anything else down.','I’ve read it. I’ve forgotten it.','They’ve got a point. Don’t tell them.','I’ll bring it up at drinks.'],
 kaz:['You lot are funny up there.','Right you are. All good at this end.','Is this how Canberra talks all day?','I’ll take your word for it.','We’ve had a laugh about that one.','Tell them hello from all of us.','I don’t know what that means, but I’m on your side.','Got it. Drink some water.'],
 dia:['I’ve made a note, and a note about the note.','I sit next to them. I saw it being typed.','That doesn’t need a meeting. Does it need a meeting?','I’ll put it with the others.','Done, before you asked.','I’ve moved something to make room for that.','That’s all in hand.','In the diary, in pencil.']}
/** What an email is about, however late in the day or the thread it comes. */
export const about=(m:Pick<Mail,'id'|'sub'|'from'|'name'>)=>passed[m.id]?m.id:passed[m.sub]&&!m.id.startsWith('b')?m.sub:m.id.startsWith('b')?'':m.id.replace(/\d+$/,'')
/** What this person could say about this email, best first. */
export function reactions(m:Pick<Mail,'id'|'sub'|'from'|'name'>,to:Aide_):{own:string[],pool:string[]}{
 const x=passed[about(m)]?.[to],own=x===undefined?[]:[x].flat()
 return m.from==='con'?{own:own.length||m.name?own:overpass[to],pool:again[to]}:{own,pool:inside[to]}
}
