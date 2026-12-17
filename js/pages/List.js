import { store } from "../main.js";
import { embed } from "../util.js";
import { score } from "../score.js";
import { fetchEditors, fetchList } from "../content.js";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js";

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <table class="list" v-if="list">
                    <tr v-for="([level, err], i) in list">
                        <td class="rank">
                            <p v-if="i + 1 <= 10000" class="type-label-lg">#{{ i + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == i, 'error': !level }">
                            <button @click="selected = i">
                                <span class="type-label-lg">{{ level?.name || \`Error (\${err}.json)\` }}</span>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="level-container">
                <div class="level" v-if="level">
                    <h1>{{ level.name }}</h1>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier"></LevelAuthors>
                    <p v-if="level.description" class="type-body">{{ level.description }}</p>
                    <div class="packs" v-if="level.packs.length > 0">
                        <div v-for="pack in level.packs" class="tag" :style="{background:pack.colour}">
                            <p>{{pack.name}}</p>
                        </div>
                    </div>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">ID</div>
                            <p>{{ level.id }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">Initial Placement</div>
                            <p>{{ level.password || 'N/A' }}</p>
                        </li>
                    </ul>
                    <h2>Records</h2>
                    <p v-if="selected + 1 <= 75"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else-if="selected +1 <= 10000"><strong>100%</strong> or better to qualify</p>
                    <p v-else>This level does not accept new records.</p>
                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a :href="record.link" target="_blank" class="type-label-lg">{{ record.user }}</a>
                            </td>
                            <td class="mobile">
                                <img v-if="record.mobile" :src="\`/assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`" alt="Mobile">
                            </td>
                            <td class="hz">
                                <p>{{ record.hz }}Hz</p>
                            </td>
                        </tr>
                    </table>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Website layout made by <a href="https://tsl.pages.dev/" target="_blank">TheShittyList</a></p>
                    </div>
                    <template v-if="editors">
                        <h3>List Editors</h3>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>
                    <h3>Completion & Verification Requirements</h3>
                    <p>
                        All completions and verifications must include audible clicks throughout the entire successful completion attempt. Clicks must be clearly audible and reasonably consistent in volume.
                    </p>
                    <p>
                        At least one death must occur before the successful completion attempt. This rule does not apply if the player completes the level on their first attempt and the recording clearly shows that they entered the level for the first time.
                    </p>
                    <p>
                        All completions and verifications must be uploaded as YouTube videos. For Top 20 levels, the raw recording of the successful completion attempt must also be attached to the video.
                    </p>
                    <p>
                        Mobile players must show their taps on-screen alongside audible clicks. Tap indicators must be visible, and the audio must be clear and consistent.
                    </p>
                    <p>
                        The use of clickbots or any automated clicking tools is strictly prohibited.
                    </p>
                    <p>
                        If your mod menu provides a cheat indicator, it is mandatory to enable it. If no cheat indicator is available, you must clearly disclose the mod menu used and any hacks enabled in either the video or its description.
                    </p>
                    <p>
                        Noclip Accuracy and Physics Bypass are strictly prohibited.
                    </p>
                    <p>
                        The use of click sound mods or modifications that alter the audible clicking sounds is strictly prohibited. All click audio must accurately represent the player's actual inputs.
                    </p>
                    <p>
                        Before ending your recording, you must open the level statistics menu and clearly show your total attempt count.
                    </p>
                    <p>
                        When verifying a level, the verifier MUST show the entire process of uploading the level, from beginning to completion, without any cuts in the footage.
                    </p>

                    <h3>Level Submission Requirements</h3>
                    <p>
                        You must join the official BRL Discord server to submit levels for verification and potential placement on the list. The BRL is a community-specific level list, and its rules and rankings apply exclusively to levels submitted to and accepted by this community.
                    </p>
                    <p>
                        Every submitted level must contain at least one recognisable theme: Brainrot artwork, themes or sounds; femboy-related content; memes; or dad jokes.
                    </p>
                    <p>
                        Levels must be at least 31 seconds long. Levels shorter than 31 seconds will not be accepted.
                    </p>
                    <p>
                        Directly copying levels from outside the BRL is prohibited. Remakes of existing levels are permitted provided they are sufficiently original and do not directly replicate the original. Copying another creator's level is only permitted with their explicit permission, and proper credit must be given.
                    </p>
                    <p>
                        Layout-only submissions will not be accepted. Levels must include decorations, structures, and sufficient effort in their overall presentation. Decoration does not need to be extraordinary, but the level should look reasonably finished and presentable.
                    </p>
                    <p>
                        Secret paths, hidden shortcuts, and altered routes are not permitted. Players must complete the level through its intended route, and all unintended shortcuts must be patched.
                    </p>
                    <p>
                        Any Low Detail Mode (LDM) or Ultra Low Detail Mode (ULDM) version must receive moderator approval before being used for a submission. Contact the staff to confirm that your version is acceptable.
                    </p>
                    <p>
                        Levels must not be entirely spam-based. The BRL does not enforce a fixed clicks-per-second (CPS) limit. However, click speed and spam sections will be reviewed during level evaluation. If the CPS requirements or gameplay are considered excessively demanding or unreasonable, the level may be rejected at the moderators' discretion. This is intended to prevent the BRL from becoming an entirely spam-focused challenge list while still allowing creative and challenging gameplay.
                    </p>
                    <p>
                        If your level uses a song that is not hosted on Newgrounds (NONG), your YouTube completion or verification video must include a download link to the song.
                    </p>
                    <p>
                        Avoid excessively difficult chokepoints and try to maintain a reasonable level of difficulty throughout the level. The level can be challenging, but its gameplay should not be unnecessarily frustrating or unbalanced.
                    </p>
                    <p>
                        Images created using the Geometrize mod must not exceed 500 objects. Excessively large images can cause server issues and break level IDs, potentially resulting in level removal.
                    </p>
                    <p>
                        A level must be officially listed to qualify for placement on the BRL. Unlisted levels will not receive a ranking.
                    </p>
                    <p>
                        Levels must not exceed 28 minutes in length. Auto levels are strictly prohibited.
                    </p>
                    <p>
                        The use of Random Triggers is strictly prohibited.
                    </p>
                    <p>
                        Triple clicks, quadruple clicks, and any higher click combinations are strictly prohibited. Double clicks are permitted.
                    </p>
                    <p>
                        NSFW content is strictly prohibited. Suggestive jokes are allowed, but must remain within reasonable limits.
                    </p>

                    <h3>General Fairness & Conduct</h3>
                    <p>
                        All submissions must follow the rules and requirements outlined above. Moderators reserve the right to review and reject any completion, verification, or level submission that violates these guidelines.
                    </p>
                    <p>
                        If you are unsure whether a level, mod, recording, or gameplay mechanic is allowed, contact the staff before submitting.
                    </p>
                    <p>
                        Attempting to bypass these rules, conceal prohibited modifications, or misrepresent a completion may result in disqualification.
                    </p>
                    <p>
                        The Brainrot List is intended to provide a fair, original, and challenging ranking environment for levels created within its community. Our goal is to encourage creativity, originality, and challenging gameplay while keeping the Brainrot theme at the heart of every submission.
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        loading: true,
        selected: 0,
        errors: [],
        roleIconMap,
        store
    }),
    computed: {
        level() {
            return this.list[this.selected][0];
        },
        video() {
            if (!this.level.showcase) {
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    async mounted() {
        // Hide loading spinner
        this.list = await fetchList();
        this.editors = await fetchEditors();

        // Error handling
        if (!this.list) {
            this.errors = [
                "Failed to load list. Retry in a few minutes or notify list staff.",
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => {
                        return `Failed to load level. (${err}.json)`;
                    })
            );
            if (!this.editors) {
                this.errors.push("Failed to load list editors.");
            }
        }

        this.loading = false;
    },
    methods: {
        embed,
        score,
    },
};
