import mongoose, { Schema, Document } from 'mongoose';

export interface IGithubIntegration {
    connected: boolean;
    accessToken?: string;
    refreshToken?: string;
    username?: string;
    connectedAt?: Date;
}

export interface IYoutubeIntegration {
    connected: boolean;
    accessToken?: string;
    refreshToken?: string;
    username?: string;
    connectedAt?: Date;
}

export interface IPublicProfile {
    enabled: boolean;
    displayName?: string;
    bio?: string;
}

export interface IUser {
    email: string;
    username: string;
    name: string;
    passwordHash: string;
    integrations: {
        github?: IGithubIntegration;
        youtube?: IYoutubeIntegration;
    };
    publicProfile: IPublicProfile;
    createdAt: Date;
    updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {
    _id: mongoose.Types.ObjectId;
}

const GithubIntegrationSchema = new Schema<IGithubIntegration>({
    connected: { type: Boolean, default: false },
    accessToken: { type: String, select: false },
    refreshToken: { type: String, select: false },
    username: String,
    connectedAt: Date
}, { _id: false });

const YoutubeIntegrationSchema = new Schema<IYoutubeIntegration>({
    connected: { type: Boolean, default: false },
    accessToken: { type: String, select: false },
    refreshToken: { type: String, select: false },
    username: String,
    connectedAt: Date
}, { _id: false });

const PublicProfileSchema = new Schema<IPublicProfile>({
    enabled: { type: Boolean, default: true },
    displayName: String,
    bio: String
}, { _id: false });

const UserSchema = new Schema<IUserDocument>({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
    },
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [20, 'Username must not exceed 20 characters'],
        match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores']
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [50, 'Name must not exceed 50 characters']
    },
    passwordHash: {
        type: String,
        required: [true, 'Password is required'],
        select: false
    },
    integrations: {
        github: { type: GithubIntegrationSchema, default: () => ({}) },
        youtube: { type: YoutubeIntegrationSchema, default: () => ({}) }
    },
    publicProfile: {
        type: PublicProfileSchema,
        default: () => ({})
    }
}, {
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            const { _id, __v, passwordHash, ...rest } = ret;
            return {
                ...rest,
                id: _id
            };
        }
    }
});

// Indexes for performance
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ username: 1 }, { unique: true });
UserSchema.index({ 'integrations.github.username': 1 }, { sparse: true });
UserSchema.index({ 'integrations.youtube.username': 1 }, { sparse: true });

export const UserModel = mongoose.model<IUserDocument>('User', UserSchema);