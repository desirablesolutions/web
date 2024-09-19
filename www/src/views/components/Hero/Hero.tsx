export const defaultProps = {
  title: (
    <>
      <span className="block leading-none">We solve</span>
      <span className="block leading-none">Complex problems</span>
      <span className="block leading-none">for (y)</span>
        <div className="absolute bottom-0 left-0 hidden w-full h-px mb-1 bg-white lg:block xl:mb-3 3xl:mb-4" />
     
    </>
  ),
  cta: {
    primary: {},
    secondary: {
      name: "default"
    },
  },
};

export type HeroProps = {};

/**
 * Renders a Hero component with a title, optional secondary CTA, and primary CTA.
 * @param {Object} props - The component props.
 * @param {string} props.title - The main title to display.
 * @param {Object} [props.cta] - Optional call-to-action object.
 * @param {Object} [props.cta.secondary] - Optional secondary CTA object.
 * @param {string} [props.cta.secondary.name] - The text for the secondary CTA.
 * @param {Object} [props.cta.primary] - Optional primary CTA object.
 * @param {string} props.cta.primary.name - The text for the primary CTA button.
 * @param {string} props.cta.primary.url - The URL for the primary CTA button.
 * @returns {JSX.Element} A section containing the hero component with title and CTAs.
 */
export default function Hero(props: any) {
  const { title } = props;
  /**
   * Renders a title component with customizable text
   * @param {Object} props - The component props
   * @param {string} [props.title] - The title text to display
   * @returns {JSX.Element} A heading element with styled text
   */
  const Title = () => {
    return (
      <h1 className="mb-20 font-medium text-white text-8xl xl:text-8xl 3xl:text-9xl">
        {title ?? defaultProps.title}
      </h1>
    );
  };

  return (
    <section className="relative pb-24 overflow-hidden font-serif md:pb-52">
      <div className="h-16">
        <div className="absolute top-0 left-1/2">
          <div className="w-px h-16 bg-gray-900" />
          <div className="w-px h-24 bg-white" />
        </div>
      </div>
      <div className="container px-4 mx-auto">
        <div className="">
        <h1 className="mb-20 font-medium text-white text-9xl ">
        {title ?? defaultProps.title}
      </h1>
          <div>
            {props?.cta?.secondary ? (
              <a className="inline-flex items-center mb-20 text-white" href="#">
                <span className="mr-4">{props?.cta?.secondary?.name}</span>
                <div />
              </a>
            ) : (
              <a className="inline-flex items-center mb-20 text-white" href="#">
                <span className="mr-4">
                  {defaultProps?.cta?.secondary?.name}
                </span>
                <div />
              </a>
            )}
          </div>
          {props?.cta ? (
            <a
              className="inline-block w-full py-4 font-medium text-center text-white transition bg-indigo-500 rounded sm:w-auto px-7 hover:bg-indigo-600 duration-250"
              href={props?.cta.primary?.url}
            >
              {props?.cta?.primary.name}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
