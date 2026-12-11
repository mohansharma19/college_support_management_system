
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const prisma = require("./prisma");

let io;

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Authenticate socket connection using JWT
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication token missing"));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            socket.user = {
                id: decoded.id,
                role: decoded.role
            };

            next();
        } catch (error) {
            next(new Error("Invalid or expired token"));
        }
    });

    io.on("connection", (socket) => {
        console.log("Chat user connected:", socket.user.id);

        // Client sends: { ticketId: "..." }
        socket.on("join_ticket", async ({ ticketId }, callback) => {
            try {
                if (!ticketId) {
                    return callback?.({
                        success: false,
                        message: "Ticket ID is required"
                    });
                }

                const ticket = await prisma.ticket.findUnique({
                    where: { id: ticketId },
                    select: {
                        studentId: true,
                        supportId: true,
                        developerId: true
                    }
                });

                if (!ticket) {
                    return callback?.({
                        success: false,
                        message: "Ticket not found"
                    });
                }

                const allowed =
                    ticket.studentId === socket.user.id ||
                    ticket.supportId === socket.user.id ||
                    ticket.developerId === socket.user.id;

                if (!allowed) {
                    return callback?.({
                        success: false,
                        message: "You cannot join this chat"
                    });
                }

                socket.join(ticketId);

                callback?.({
                    success: true,
                    message: "Joined ticket chat successfully"
                });
            } catch (error) {
                console.error("Join Ticket Error:", error);

                callback?.({
                    success: false,
                    message: "Unable to join chat"
                });
            }
        });

        socket.on("disconnect", () => {
            console.log("Chat user disconnected:", socket.user.id);
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO is not initialized");
    }

    return io;
};

module.exports = { initSocket, getIO };
