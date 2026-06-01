const openDialog = document.querySelector("#open-dialog");
const popupElement = document.querySelector("dialog");
const closeDialog = document.querySelector("#close-dialog");

openDialog.addEventListener("click", () => {
  popupElement.showModal();
});

closeDialog.addEventListener("click", () => {
  popupElement.close();
});

const form = document.querySelector("#form");
const titleInput = document.querySelector("#title");
const bodyInput = document.querySelector("#body");
const userIdInput = document.querySelector("#userId");
const postIdInput = document.querySelector("#postId");

async function getSinglePost(id = 1) {
  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts/${id}`,
    );
    const data = await response.json();

    if (!data) {
      throw new Error("მონაცემები ვერ მოიძებნა");
    }

    return data;
  } catch (error) {
    console.log(error);
  }
}

async function deletePost(id) {
  try {
    await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
      method: "DELETE",
    });

    const card = document.querySelector(`[data-card-id="${id}"]`);

    if (card) {
      card.remove();
    }
  } catch (error) {
    console.log(error);
  }
}

function postActions() {
  const deleteButtons = document.querySelectorAll(".delete-btn");
  const editButtons = document.querySelectorAll(".edit-btn");

  deleteButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      deletePost(btn.dataset.postId);
    });
  });

  editButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const data = await getSinglePost(btn.dataset.postId);

      titleInput.value = data.title;
      bodyInput.value = data.body;
      userIdInput.value = data.userId;

      postIdInput.value = data.id;

      popupElement.showModal();
    });
  });
}

function getAllPosts() {
  fetch("https://jsonplaceholder.typicode.com/posts?_limit=10", {
    method: "GET",
  })
    .then((response) => response.json())
    .then((data) => {
      let container = document.querySelector("#posts-container");

      if (!container) {
        container = document.createElement("div");
        container.id = "posts-container";
        document.querySelector(".container").append(container);
      }

      container.innerHTML = "";

      data.forEach((post) => {
        container.innerHTML += `
					<div data-card-id="${post.id}" style="border:1px solid #ccc;padding:15px;margin:10px 0;">
						<h3>${post.title}</h3>
						<p>${post.body}</p>

						<button
							class="edit-btn"
							data-post-id="${post.id}"
						>
							Edit
						</button>

						<button
							class="delete-btn"
							data-post-id="${post.id}"
						>
							Delete
						</button>
					</div>
				`;
      });

      postActions();
    })
    .catch((error) => {
      console.log(error);
    });
}

getAllPosts();

async function createNewPost(post) {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: {
        "Content-type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify(post),
    });

    const data = await response.json();

    console.log(data);

    getAllPosts();
    form.reset();
    popupElement.close();
  } catch (error) {
    console.log(error);
  }
}

async function updatePost(postObj) {
  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts/${postObj.id}`,
      {
        method: "PUT",
        headers: {
          "Content-type": "application/json; charset=UTF-8",
        },
        body: JSON.stringify(postObj),
      },
    );

    const data = await response.json();

    console.log(data);

    getAllPosts();

    postIdInput.value = "";
    form.reset();
    popupElement.close();
  } catch (error) {
    console.log(error);
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const newPost = {
    title: titleInput.value,
    body: bodyInput.value,
    userId: Number(userIdInput.value),
  };

  if (postIdInput.value === "") {
    createNewPost(newPost);
  } else {
    updatePost({
      ...newPost,
      id: Number(postIdInput.value),
    });
  }
});
