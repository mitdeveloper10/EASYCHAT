$(document).ready(function() {
    let currentUser = null;
    let currentRoomCode = null;
    const socket = io();

    // Authenticate user
    $.get('/api/me', function(response) {
        if (response.success) {
            currentUser = response.user.username;
            $('#current-user').text(currentUser);
            $('#lobby-user').text(currentUser);
            $('#loading').hide();
            $('#lobby-container').show();
            
            // Fetch My Rooms
            fetchMyRooms();
        }
    }).fail(function() {
        window.location.href = "login.html";
    });

    // Fetch My Rooms
    function fetchMyRooms() {
        $.get('/api/my_rooms', function(response) {
            if (response.success) {
                const rooms = response.rooms;
                const container = $('#my-rooms-list');
                container.empty();
                
                if (rooms.length === 0) {
                    container.html('<p style="font-size: 0.8rem; color: #aaa;">You haven\'t created any rooms yet.</p>');
                } else {
                    rooms.forEach(room => {
                        const btn = $('<button class="my-room-btn"></button>');
                        btn.text(`Room: ${room.room_code}`);
                        btn.click(function() {
                            enterRoom(room.room_code);
                        });
                        container.append(btn);
                    });
                }
            }
        });
    }

    // Enter Room Function
    function enterRoom(code) {
        currentRoomCode = code;
        $('#room-code-display').text(code);
        $('#messages-container').empty();
        
        $('#lobby-container').hide();
        $('#chat-container').show();

        socket.emit('join_room', currentRoomCode);
    }

    // Lobby: Create Room (API Call)
    $('#create-room-btn').click(function() {
        const btn = $(this);
        btn.prop('disabled', true).text('Creating...');
        
        $.post('/api/create_room', function(response) {
            if (response.success) {
                $('#generated-code').text(response.roomCode);
                $('#created-code-container').show();
                btn.hide();
                fetchMyRooms(); // refresh list
            } else {
                alert('Failed to create room.');
                btn.prop('disabled', false).text('Create a New Room');
            }
        });
    });

    // Lobby: Enter Created Room
    $('#enter-created-room-btn').click(function() {
        const code = $('#generated-code').text();
        enterRoom(code);
    });

    // Lobby: Join Room (API Validation)
    $('#join-room-btn').click(function() {
        const code = $('#join-code-input').val().trim().toUpperCase();
        if (code.length === 6) {
            $('#join-error').hide();
            
            // Check Room via API
            $.post('/api/check_room', { roomCode: code }, function(response) {
                if (response.success) {
                    enterRoom(code);
                }
            }).fail(function(xhr) {
                const res = xhr.responseJSON;
                if (res && res.message) {
                    $('#join-error').text(res.message).show();
                } else {
                    $('#join-error').text("An error occurred.").show();
                }
            });
            
        } else {
            $('#join-error').text("Code must be 6 characters.").show();
        }
    });

    // Chat: Leave Room
    $('#leave-room-btn').click(function() {
        window.location.reload();
    });

    // Chat Functionality
    function appendMessage(who, text, time) {
        if (!text) return;
        const isMe = (who === currentUser);
        const className = isMe ? "you" : "them";
        
        let html = `
        <div class="${className} message">
            <div class="avatar"></div>
            <div class="message-content">
                <div class="name">${who}</div>
                <div class="text">${text}</div>
            </div>
        </div>`;
        
        $("#messages-container").append(html);
        $(".chatbox").scrollTop($(".chatbox")[0].scrollHeight);
    }

    socket.on('load_messages', function(messages) {
        $("#messages-container").empty();
        messages.forEach(msg => {
            appendMessage(msg.user, msg.text, msg.created_at);
        });
    });

    socket.on('receive_message', function(data) {
        appendMessage(data.user, data.text);
    });

    function sendMessage() {
        const text = $("#msg-input").val().trim();
        if (text && currentUser && currentRoomCode) {
            socket.emit('send_message', {
                roomCode: currentRoomCode,
                user: currentUser,
                text: text
            });
            $("#msg-input").val("");
            $("#msg-input").focus();
        }
    }

    $("#send-btn").click(sendMessage);
    $("#msg-input").keypress(function(e) {
        if (e.which === 13) sendMessage();
    });
});
