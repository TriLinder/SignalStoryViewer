<script lang="ts">
    import { onDestroy, onMount } from "svelte";
    import type { Unsubscriber } from "svelte/store";
    import { currentPageStore, stories, storyViewPageStoryIndex } from "../../stores";
    
    import RelativeDate from "../../components/RelativeDate.svelte";

    $: story = $stories && $storyViewPageStoryIndex != undefined ? $stories[$storyViewPageStoryIndex] : null;
    $: mediaSrc = story ? `/story/${story.id}/media` : null;

    $: previousStoryAvailable = $storyViewPageStoryIndex != undefined && $storyViewPageStoryIndex > 0;
    $: nextStoryAvailable = $storyViewPageStoryIndex != undefined && $stories && $storyViewPageStoryIndex < ($stories.length - 1);

    let storyIndexUnsubscribe: Unsubscriber;

    async function markStoryAsViewed() {
        if (!story) {
            return;
        }

        console.log("Marking story as viewed...");
        await fetch(`/story/${story.id}/view`);
    }

    async function reply() {
        if (!story) {
            return;
        }
        
        const replyBody = prompt();
        await fetch(`/story/${story.id}/reply`, {method: "POST", headers: {"Content-Type": "application/json"}, body:JSON.stringify({"body": replyBody})});
    }

    function goToPreviousStory() {
        if ($storyViewPageStoryIndex != undefined && previousStoryAvailable) {
            $storyViewPageStoryIndex -= 1;
        }
    }

    function goToNextStory() {
        if ($storyViewPageStoryIndex != undefined && nextStoryAvailable) {
            $storyViewPageStoryIndex += 1;
        }
    }

    onMount(function() {
        // Mark story as viewed upon first view load, and upon looking at different stories
        storyIndexUnsubscribe = storyViewPageStoryIndex.subscribe(markStoryAsViewed);
    });

    onDestroy(function() {
        storyIndexUnsubscribe();
    });
</script>

<style>
    .content {
        overflow: hidden;
    }

    .navbar-container {
        position: fixed;
        left: 0;
        top: 0;
        width: 100%;
        z-index: 5;

        display: flex;
        justify-content: center;
        align-items: center;

        flex-direction: column;
    }

    .navbar {
        background-color: rgba(0, 0, 0, .8);
        color: white;

        margin-top: 15px;
        padding: 15px;
    }

    .navbar-body {
        display: flex;
        align-items: center;
        gap: 15px;
    }

    .side-buttons {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .top-buttons {
        display: flex;
        justify-content: center;

        gap: 10px;
    }

    button {
        font-size: 18px;
        padding: 0;
        height: 30px;
    }

    .text {
        display: flex;
        flex-direction: column;
        text-align: left;
    }

    .caption {
        max-width: 250px;
        word-wrap: break-word;
    }

    .date {
        color: lightgray;
    }

    .media {
        display: flex;
        justify-content: center;
        align-items: center;
        background-color: black;

        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
    }

    img, video {
        max-width: 100%; /* Ensure the media element does not exceed the width of its container */
        max-height: 100%; /* Ensure the media element does not exceed the height of its container */
        object-fit: contain; /* Preserve aspect ratio and fit the whole image/video inside the container */
    }
</style>

{#if story}
    <div class="content">
        <div class="navbar-container">
            <div class="navbar">
                <div class="top-buttons">
                    <button disabled={!previousStoryAvailable} on:click={goToPreviousStory}>🠜</button>
                    <button disabled={!nextStoryAvailable} on:click={goToNextStory}>🠞</button>
                </div>
                
                <div class="navbar-body">
                    <div class="side-buttons">
                        <button on:click={function() {$currentPageStore = "overview"}}>✖</button>
                        <button on:click={reply}>✉︎</button>
                    </div>
                    <div class="text">
                        <span class="name"><b>{story.sender.name}</b></span>
                        <span class="date"><RelativeDate timestamp={story.timestamp}/></span>
                        {#if story.caption}
                            <p class="caption">{story.caption}</p>
                        {/if}
                    </div>
                </div>

            </div>
        </div>

        <div class="media">
            {#if story.media.type == "image"}
                <img src={mediaSrc} alt="Story content">
            {:else if story.media.type == "video"}
                <!-- svelte-ignore a11y-media-has-caption -->
                <video src={mediaSrc} controls autoplay></video>
            {/if}
        </div>
    </div>
{:else}
    Error: story not found
{/if}