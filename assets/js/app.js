const cl = console.log

const spinner = document.getElementById('spinner')

const BASE_URL = `https://jsonplaceholder.typicode.com`
const COMMENT_URL = `${BASE_URL}/comments`

const commentForm = document.getElementById('commentForm')
const nameControl = document.getElementById('name')
const emailControl = document.getElementById('email')
const bodyControl = document.getElementById('body')
const addCommentBtn = document.getElementById('addCommentBtn')
const updateCommentBtn = document.getElementById('updateCommentBtn')

let commentsArr = []
let updateId = null

function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

fetchComments()

function createCommentCards(arr){
    const commentContainer = document.getElementById('commentContainer')

    let result = ''

    arr.forEach(comment => {
        result += `
            <div class="col-md-3 mb-3" id="${comment.id}">
                <div class="card comment-card h-100">

                    <div class="card-header">
                        <h3>${comment.name}</h3>
                    </div>

                    <div class="card-body">
                        <p class="comment-email">${comment.email}</p>
                        <p>${comment.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info">
                            Edit
                        </button>

                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>
                    </div>

                </div>
            </div>
        `
    })

    commentContainer.innerHTML = result
}

function fetchComments(){
    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('GET', COMMENT_URL)
    xhr.send(null)

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let data = JSON.parse(xhr.response)

            commentsArr = [...data]

            createCommentCards(data.reverse())

            spinner.classList.add('d-none')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }

    xhr.onerror = function(){
        spinner.classList.add('d-none')
        snackbar('Something went wrong', 'error')
    }
}

function onCommentSubmit(eve){
    eve.preventDefault()

    if(
        !nameControl.value.trim() ||
        !emailControl.value.trim() ||
        !bodyControl.value.trim()
    ){
        Swal.fire({
            title: 'All Fields Are Required',
            text: 'Please fill all the fields before submitting.',
            icon: 'warning',
            confirmButtonText: 'OK'
        })
        return
    }

    let COMMENT_OBJ = {
        name: nameControl.value,
        email: emailControl.value,
        body: bodyControl.value
    }

    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('POST', COMMENT_URL)
    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8')
    xhr.send(JSON.stringify(COMMENT_OBJ))

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)

            res.name = COMMENT_OBJ.name
            res.email = COMMENT_OBJ.email
            res.body = COMMENT_OBJ.body

            commentForm.reset()

            let col = document.createElement('div')
            col.className = 'col-md-3 mb-3'
            col.id = res.id

            col.innerHTML = `
                <div class="card comment-card h-100">

                    <div class="card-header">
                        <h3>${res.name}</h3>
                    </div>

                    <div class="card-body">
                        <p class="comment-email">${res.email}</p>
                        <p>${res.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info">
                            Edit
                        </button>

                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>
                    </div>

                </div>
            `

            const commentContainer = document.getElementById('commentContainer')
            commentContainer.prepend(col)

            spinner.classList.add('d-none')
            snackbar('New comment created successfully !!!', 'success')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }

    xhr.onerror = function(){
        spinner.classList.add('d-none')
        snackbar('Something went wrong', 'error')
    }
}

function onEdit(ele){
    updateId = ele.closest('.col-md-3').id

    let EDIT_URL = `${BASE_URL}/comments/${updateId}`

    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('GET', EDIT_URL)
    xhr.send(null)

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)

            nameControl.value = res.name
            emailControl.value = res.email
            bodyControl.value = res.body

            addCommentBtn.classList.add('d-none')
            updateCommentBtn.classList.remove('d-none')

            spinner.classList.add('d-none')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }
}

function onUpdateComment(){
    if(
        !nameControl.value.trim() ||
        !emailControl.value.trim() ||
        !bodyControl.value.trim()
    ){
        Swal.fire({
            title: 'All Fields Are Required',
            text: 'Please fill all the fields before updating.',
            icon: 'warning',
            confirmButtonText: 'OK'
        })
        return
    }

    let UPDATE_OBJ = {
        name: nameControl.value,
        email: emailControl.value,
        body: bodyControl.value
    }

    spinner.classList.remove('d-none')

    let UPDATE_URL = `${BASE_URL}/comments/${updateId}`

    let xhr = new XMLHttpRequest()

    xhr.open('PATCH', UPDATE_URL)
    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8')
    xhr.send(JSON.stringify(UPDATE_OBJ))

    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let card = document.getElementById(updateId)

            card.querySelector('h3').innerHTML = UPDATE_OBJ.name
            card.querySelector('.comment-email').innerHTML = UPDATE_OBJ.email
            card.querySelector('.card-body p:last-child').innerHTML = UPDATE_OBJ.body

            commentForm.reset()

            updateId = null

            addCommentBtn.classList.remove('d-none')
            updateCommentBtn.classList.add('d-none')

            spinner.classList.add('d-none')
            snackbar('Comment updated successfully !!!', 'success')
        }else{
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }

    xhr.onerror = function(){
        spinner.classList.add('d-none')
        snackbar('Something went wrong', 'error')
    }
}

function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-3').id

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this comment?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel'
    }).then(result => {
        if(result.isConfirmed){
            spinner.classList.remove('d-none')

            let REMOVE_URL = `${BASE_URL}/comments/${REMOVE_ID}`

            let xhr = new XMLHttpRequest()

            xhr.open('DELETE', REMOVE_URL)
            xhr.send(null)

            xhr.onload = function(){
                if(xhr.status >= 200 && xhr.status <= 299){
                    document.getElementById(REMOVE_ID).remove()

                    spinner.classList.add('d-none')
                    snackbar('Comment removed successfully !!!', 'success')
                }else{
                    spinner.classList.add('d-none')
                    snackbar('Something went wrong', 'error')
                }
            }

            xhr.onerror = function(){
                spinner.classList.add('d-none')
                snackbar('Something went wrong', 'error')
            }
        }
    })
}

commentForm.addEventListener('submit', onCommentSubmit)
updateCommentBtn.addEventListener('click', onUpdateComment)