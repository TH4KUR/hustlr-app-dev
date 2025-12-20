import * as SQLite from "expo-sqlite";
import { IMessage } from "react-native-gifted-chat";
const db = SQLite.openDatabaseSync("chat.db");

export const initChatTable = async () => {
    await db.execAsync(
        `CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY NOT NULL,
        created_at TEXT,
        text TEXT,
        chatroom_id TEXT,
        sender_id TEXT,
        avatar TEXT,
        system BOOLEAN,
        attachments TEXT
      );`
    );
};

export const saveMessages = async (
    chatroom_id: string,
    sender_id: string,
    messages: any[]
): Promise<void> => {
    const query = await db.prepareAsync(
        `INSERT OR REPLACE INTO messages (id, chatroom_id, sender_id, text, created_at, attachments, system, avatar) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`
    );
    try {
        await db.withExclusiveTransactionAsync(async () => {
            const addItem = async (msg: any) => {
                // Handle different createdAt formats
                let createdAtStr: string;
                if (msg.createdAt instanceof Date) {
                    createdAtStr = msg.createdAt.toISOString();
                } else if (typeof msg.createdAt === 'string') {
                    createdAtStr = msg.createdAt;
                } else if (typeof msg.createdAt === 'number') {
                    createdAtStr = new Date(msg.createdAt).toISOString();
                } else {
                    createdAtStr = new Date().toISOString();
                }
                
                await query.executeAsync([
                    msg._id,
                    chatroom_id,
                    msg.user._id,
                    msg.text,
                    createdAtStr,
                    JSON.stringify(msg.attachments || []),
                    msg.system ? 1 : 0,
                    msg.user?.avatar || null,
                ]);
            };
            for (const msg of messages) {
                await addItem(msg);
            }
        });
    } finally {
        query.finalizeAsync();
    }
};

export const getMessages = async (
    chatroom_id: string,
    userId: string
): Promise<IMessage[]> => {
    const result = await db.getAllAsync(
        `SELECT * FROM messages WHERE chatroom_id = ? ORDER BY created_at DESC;`,
        [chatroom_id]
    );
    const messages: IMessage[] = [];
    for (const row of result as any[]) {
        messages.push({
            _id: row.id,
            text: row.text,
            createdAt: new Date(row.created_at),
            user: {
                _id: row.sender_id,
                avatar: row.sender_id !== userId ? row.avatar : undefined,
            },
            system: row.system,
            attachments: row.attachments ? JSON.parse(row.attachments) : [],
        });
    }
    return messages;
};
