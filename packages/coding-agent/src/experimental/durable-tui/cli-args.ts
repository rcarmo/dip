export interface TuiArgs {
	continueSession: boolean;
	resumeSession: boolean;
	sessionId: string | undefined;
	provider: string | undefined;
	model: string | undefined;
	noExtensions: boolean;
	withExtensions: boolean;
	extraExtensions: string[];
	systemPrompt: string | undefined;
	appendSystemPrompt: string[];
	list: boolean;
}

export function shouldUseResumePicker(args: Pick<TuiArgs, "resumeSession" | "sessionId">): boolean {
	return args.resumeSession && args.sessionId === undefined;
}

export function parseArgs(argv: readonly string[]): TuiArgs {
	const args: TuiArgs = {
		continueSession: false,
		resumeSession: false,
		sessionId: undefined,
		provider: undefined,
		model: undefined,
		noExtensions: false,
		withExtensions: false,
		extraExtensions: [],
		systemPrompt: undefined,
		appendSystemPrompt: [],
		list: false,
	};
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		const value = () => {
			const next = argv[++i];
			if (next === undefined) {
				console.error(`dip: ${arg} requires a value`);
				process.exit(1);
			}
			return next;
		};
		switch (arg) {
			case "--continue":
			case "-c":
				args.continueSession = true;
				break;
			case "--resume":
			case "-r":
				args.resumeSession = true;
				break;
			case "--provider":
				args.provider = value();
				break;
			case "--model":
				args.model = value();
				break;
			case "--no-extensions":
			case "-ne":
				args.noExtensions = true;
				break;
			case "--with-extensions":
				args.withExtensions = true;
				break;
			case "--extension":
			case "-e":
				args.extraExtensions.push(value());
				break;
			case "--system-prompt":
				args.systemPrompt = value();
				break;
			case "--append-system-prompt":
				args.appendSystemPrompt.push(value());
				break;
			case "--session":
				args.sessionId = value();
				break;
			case "--list":
				args.list = true;
				break;
			case "--help":
			case "-h":
				process.stdout.write(
					"usage: dip [--continue|-c] [--resume|-r] [--session ID] [--provider P --model M] [--no-extensions|-ne] [--with-extensions] [-e PATH]... [--system-prompt TEXT] [--append-system-prompt TEXT]... [--list] [--version|-v]\n" +
						"       dip -p [prompt] [--mode text|json] [--session ID] [--provider P --model M] [-e PATH]...\n" +
						"       dip --mode rpc [--session ID] [--provider P --model M] [-e PATH]...\n",
				);
				process.exit(0);
				break;
			default:
				if (arg.startsWith("--provider=")) args.provider = arg.slice("--provider=".length);
				else if (arg.startsWith("--model=")) args.model = arg.slice("--model=".length);
				else {
					console.error(`dip: unknown argument ${arg}`);
					process.exit(1);
				}
		}
	}
	return args;
}
