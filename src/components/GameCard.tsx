import { Game } from "@/models/dto";
import { useRouter } from "next/navigation";


export function GameCard(props: Game) {
  const router = useRouter();

  const onGameClick = () => {
    if (props.isActive) {
      router.push(`/game/${props.id}`)
    } else {
      alert("Coming soon")
    }
  }

  return (
    <div
      onClick={onGameClick}
      className="
        bg-white rounded-2xl overflow-hidden shadow-md
        hover:shadow-xl hover:-translate-y-1 transition-all duration-300
        cursor-pointer max-w-[500px]
      "
    >
      <div className="relative w-auto h-auto">
        <img
          src={props.imageUrl}
          alt={props.title}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <h2 className="text-lg text-black font-semibold mb-1">{props.title}</h2>
        <p className="text-sm text-black mb-2 flex-grow">
          {props.description}
        </p>
        <span className="text-blue-600 text-sm font-medium hover:underline">
          Enter →
        </span>
      </div>
    </div>
  )
}