var currentUser = "";

// LOGIN FUNCTION

document.getElementById("loginForm").addEventListener("submit",
function(event) {

    event.preventDefault();

    currentUser = document.getElementById("userName").value;

    sessionStorage.setItem("user", currentUser);

    showBlog();

});


// SHOW BLOG PAGE

function showBlog() {

    document.getElementById("loginPage").style.display = "none";

    document.getElementById("blogPage").style.display = "block";

    document.getElementById("welcomeUser").innerText =
        "Welcome, " + currentUser + "!";

    displayStories();

}


// LOGOUT FUNCTION

function logout() {

    sessionStorage.removeItem("user");

    currentUser = "";

    document.getElementById("blogPage").style.display = "none";

    document.getElementById("loginPage").style.display = "block";

    document.getElementById("loginForm").reset();

}


// LOAD EXISTING POSTS

var posts = [];

try {
    posts = JSON.parse(localStorage.getItem("travelPosts")) || [];
} catch (error) {
    posts = [];
}


// PHOTO PREVIEW

document.getElementById("photos").addEventListener("change",
function() {

    var files = this.files;

    var preview = document.getElementById("preview");

    preview.innerHTML = "";

    for (var i = 0; i < files.length; i++) {

        var reader = new FileReader();

        reader.onload = function(event) {

            var img = document.createElement("img");

            img.src = event.target.result;

            preview.appendChild(img);

        };

        reader.readAsDataURL(files[i]);

    }

});


// PUBLISH STORY

document.getElementById("storyForm").addEventListener("submit",
function(event) {

    event.preventDefault();

    var title = document.getElementById("title").value.trim();

    var location = document.getElementById("location").value.trim();

    var story = document.getElementById("story").value.trim();

    var files = document.getElementById("photos").files;

    if (title === "" || location === "" || story === "") {

        alert("Please fill all the details!");

        return;

    }

    var images = [];

    var completed = 0;

    function saveStory() {

        var newPost = {

            title: title,

            location: location,

            story: story,

            user: currentUser,

            images: images,

            likes: 0

        };

        posts.unshift(newPost);

        try {

            localStorage.setItem("travelPosts",
                JSON.stringify(posts));

            displayStories();

            document.getElementById("storyForm").reset();

            document.getElementById("preview").innerHTML = "";

            alert("Your travel story was published!");

        }

        catch (error) {

            posts.shift();

            alert("Storage is full. Please use fewer or smaller photos.");

        }

    }


    // READ UPLOADED PHOTOS

    if (files.length === 0) {

        saveStory();

    }

    else {

        for (var i = 0; i < files.length; i++) {

            if (!files[i].type.startsWith("image/")) {

                alert("Please select image files only!");

                return;

            }

            if (files[i].size > 1500000) {

                alert("Each photo must be smaller than 1.5 MB.");

                return;

            }

        }

        for (let i = 0; i < files.length; i++) {

            var reader = new FileReader();

            reader.onload = function(event) {

                images.push(event.target.result);

                completed++;

                if (completed === files.length) {

                    saveStory();

                }

            };

            reader.readAsDataURL(files[i]);

        }

    }

});


// DISPLAY ALL STORIES

function displayStories() {

    var list = document.getElementById("storyList");

    list.innerHTML = "";

    if (posts.length === 0) {

        list.innerHTML = "<p>No stories yet. Be the first to share!</p>";

        return;

    }

    posts.forEach(function(post, index) {

        var article = document.createElement("article");

        var heading = document.createElement("h3");

        heading.textContent = post.title;

        var place = document.createElement("p");

        place.textContent = "📍 " + post.location;

        var author = document.createElement("p");

        author.textContent = "Posted by: " + post.user;

        var description = document.createElement("p");

        description.textContent = post.story;

        article.appendChild(heading);

        article.appendChild(place);

        article.appendChild(author);

        article.appendChild(description);


        // DISPLAY PHOTOS

        if (post.images) {

            post.images.forEach(function(photo) {

                var img = document.createElement("img");

                img.src = photo;

                article.appendChild(img);

            });

        }


        // LIKE BUTTON

        var likeButton = document.createElement("button");

        likeButton.textContent = "❤️ Like (" + post.likes + ")";

        likeButton.onclick = function() {

            post.likes++;

            savePosts();

        };

        article.appendChild(likeButton);


        // SHARE BUTTON

        var shareButton = document.createElement("button");

        shareButton.textContent = "📤 Share";

        shareButton.onclick = function() {

            shareStory(post);

        };

        article.appendChild(shareButton);


        list.appendChild(article);

    });

}


// SAVE UPDATED POSTS

function savePosts() {

    try {

        localStorage.setItem("travelPosts", JSON.stringify(posts));

        displayStories();

    }

    catch (error) {

        alert("Could not save the changes.");

    }

}


// SHARE STORY WITH FRIENDS

function shareStory(post) {

    var message = "Check out this travel story on TripTales!\n\n"
        + post.title + "\n"
        + "Location: " + post.location + "\n"
        + post.story + "\n\n"
        + "Posted by: " + post.user;

    if (navigator.share) {

        navigator.share({

            title: post.title,

            text: message,

            url: window.location.href

        }).catch(function(error) {

            console.log("Sharing cancelled.");

        });

    }

    else if (navigator.clipboard) {

        navigator.clipboard.writeText(message + "\n" +
            window.location.href)
            .then(function() {

                alert("Story details copied! You can send them to friends.");

            });

    }

    else {

        alert(message);

    }

}


// CHECK LOGIN SESSION

window.onload = function() {

    var savedUser = sessionStorage.getItem("user");

    if (savedUser) {

        currentUser = savedUser;

        showBlog();

    }

};